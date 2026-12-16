const { Op } = require('sequelize');
const { sequelize } = require('../models');
const { STATUS_CODES, OTP_PURPOSES, USER_ROLES } = require('../constants');
const { Logger } = require('../config');
const {
    UserRepository,
    RoleRepository,
    UserRoleRepository,
    OtpRepository,
    DeveloperDocumentRepository,
} = require('../repositories');
const {
    AppError,
    hashPassword,
    comparePassword,
    generateOtp,
    sendOtpEmail,
} = require('../utils');

const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES) || 10;

class AuthService {
    constructor() {
        this.userRepository = new UserRepository();
        this.roleRepository = new RoleRepository();
        this.userRoleRepository = new UserRoleRepository();
        this.otpRepository = new OtpRepository();
        this.developerDocumentRepository = new DeveloperDocumentRepository();
    }

    async _issueOtp(email, purpose, transaction) {
        await this.otpRepository.invalidateActiveOtps(email, purpose, { transaction });

        const otp = generateOtp(6);
        const otpHash = await hashPassword(otp);
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

        await this.otpRepository.create(
            {
                email,
                otp_hash: otpHash,
                purpose,
                expires_at: expiresAt,
                is_used: false,
            },
            { transaction }
        );

        return otp;
    }

    async _sendOtpSafely({ to, fullName, otp }) {
        try {
            await sendOtpEmail({
                to,
                fullName,
                otp,
                expiresInMinutes: OTP_EXPIRY_MINUTES,
            });
            return true;
        } catch (error) {
            Logger.error(`Failed to send OTP email to ${to}: ${error.message}`);
            return false;
        }
    }

    _sanitizeUser(user, roles = []) {
        return {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            phone_number: user.phone_number,
            avatar_url: user.avatar_url || null,
            is_privacy_accepted: Boolean(user.is_privacy_accepted),
            is_verified: Boolean(user.is_verified),
            roles,
            createdAt: user.createdAt,
        };
    }

    async _resolveNextStep(user, roles) {
        if (!user.is_verified) {
            return 'otp_verification';
        }
        if (roles.includes(USER_ROLES.DEVELOPER)) {
            if (!user.developerProfile) {
                return 'professional_info';
            }
            const docsCount = await this.developerDocumentRepository.count({
                where: { developer_id: user.id },
            });
            if (docsCount === 0) {
                return 'document_upload';
            }
        }
        return 'completed';
    }

    async _buildAuthResponse(user) {
        const roles = (user.roles || []).map((r) => r.name);
        const nextStep = await this._resolveNextStep(user, roles);

        return {
            user: this._sanitizeUser(user, roles),
            next_step: nextStep,
        };
    }

    /**
     * Step 1: Register basic user details, assign role, and send verification OTP.
     */
    async signup({ full_name, email, phone_number, password, role, is_privacy_accepted }) {
        const { user, otp } = await sequelize.transaction(async (transaction) => {
            const existingUser = await this.userRepository.findByEmailOrPhone(
                email,
                phone_number,
                { transaction }
            );

            if (existingUser) {
                const field = existingUser.email === email ? 'email' : 'phone number';
                throw new AppError(
                    `An account with this ${field} already exists`,
                    STATUS_CODES.CONFLICT
                );
            }

            const roleRecord = await this.roleRepository.findByName(role, { transaction });
            if (!roleRecord) {
                throw new AppError(
                    `Role '${role}' is not configured in the system`,
                    STATUS_CODES.BAD_REQUEST
                );
            }

            const passwordHash = await hashPassword(password);
            const createdUser = await this.userRepository.create(
                {
                    full_name,
                    email,
                    phone_number,
                    password_hash: passwordHash,
                    is_privacy_accepted: Boolean(is_privacy_accepted),
                    is_verified: false,
                },
                { transaction }
            );

            await this.userRoleRepository.create(
                {
                    user_id: createdUser.id,
                    role_id: roleRecord.id,
                },
                { transaction }
            );

            const generatedOtp = await this._issueOtp(
                email,
                OTP_PURPOSES.EMAIL_VERIFICATION,
                transaction
            );

            return { user: createdUser, otp: generatedOtp };
        });

        const otpSent = await this._sendOtpSafely({
            to: user.email,
            fullName: user.full_name,
            otp,
        });

        return {
            user: this._sanitizeUser(user, [role]),
            otp_sent: otpSent,
            next_step: 'otp_verification',
        };
    }

    async _verifyOtpRecord(email, otp, purpose) {
        const otpRecord = await this.otpRepository.findLatestValidOtp(email, purpose);
        if (!otpRecord) {
            throw new AppError('OTP is invalid or has expired', STATUS_CODES.BAD_REQUEST);
        }

        const isMatch = await comparePassword(otp, otpRecord.otp_hash);
        if (!isMatch) {
            throw new AppError('Invalid OTP', STATUS_CODES.BAD_REQUEST);
        }

        return otpRecord;
    }

    /**
     * Step 2: Verify OTP, mark email verified, and issue JWT for subsequent onboarding steps.
     */
    async verifyOtp({ email, otp, purpose = OTP_PURPOSES.EMAIL_VERIFICATION }) {
        const user = await this.userRepository.findByEmailWithRoles(email);
        if (!user) {
            throw new AppError('User not found', STATUS_CODES.NOT_FOUND);
        }

        const otpRecord = await this._verifyOtpRecord(email, otp, purpose);

        const updatedUser = await sequelize.transaction(async (transaction) => {
            await this.otpRepository.update(
                otpRecord.id,
                { is_used: true },
                { transaction }
            );

            if (purpose === OTP_PURPOSES.EMAIL_VERIFICATION && !user.is_verified) {
                await this.userRepository.update(
                    user.id,
                    { is_verified: true },
                    { transaction }
                );
                user.is_verified = true;
            }

            return user;
        });

        if (purpose === OTP_PURPOSES.PASSWORD_RESET) {
            return {
                email: updatedUser.email,
                purpose,
                next_step: 'reset_password',
            };
        }

        return await this._buildAuthResponse(updatedUser);
    }

    /**
     * Authenticate an existing verified user via email or phone_number and password.
     */
    async login({ email, phone_number, password }) {
        const user = await this.userRepository.findByIdentifierWithRoles({
            email,
            phone_number,
        });

        if (!user) {
            throw new AppError(
                'Invalid email/phone number or password',
                STATUS_CODES.UNAUTHORIZED
            );
        }

        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            throw new AppError(
                'Invalid email/phone number or password',
                STATUS_CODES.UNAUTHORIZED
            );
        }

        if (!user.is_verified) {
            throw new AppError(
                'Email is not verified. Please verify your email via OTP before logging in',
                STATUS_CODES.FORBIDDEN
            );
        }

        return await this._buildAuthResponse(user);
    }

    /**
     * Issue a fresh OTP for an unverified user (or password reset flow).
     */
    async resendOtp({ email, purpose = OTP_PURPOSES.EMAIL_VERIFICATION }) {
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new AppError('User not found', STATUS_CODES.NOT_FOUND);
        }

        if (purpose === OTP_PURPOSES.EMAIL_VERIFICATION && user.is_verified) {
            throw new AppError('Email is already verified', STATUS_CODES.BAD_REQUEST);
        }

        const otp = await sequelize.transaction(async (transaction) => {
            return await this._issueOtp(email, purpose, transaction);
        });

        const otpSent = await this._sendOtpSafely({
            to: user.email,
            fullName: user.full_name,
            otp,
        });

        return {
            email: user.email,
            purpose,
            otp_sent: otpSent,
            expires_in_minutes: OTP_EXPIRY_MINUTES,
        };
    }

    /**
     * Reset user password after OTP verification (via session resetEmail or email + otp).
     */
    async resetPassword({ email, otp, new_password, session_email }) {
        const targetEmail = session_email || email;

        if (!targetEmail || (!session_email && !otp)) {
            throw new AppError(
                'OTP verification is required before resetting password',
                STATUS_CODES.UNAUTHORIZED
            );
        }

        const user = await this.userRepository.findByEmail(targetEmail);
        if (!user) {
            throw new AppError('User not found', STATUS_CODES.NOT_FOUND);
        }

        let otpRecord = null;
        if (!session_email) {
            otpRecord = await this._verifyOtpRecord(
                targetEmail,
                otp,
                OTP_PURPOSES.PASSWORD_RESET
            );
        }

        const passwordHash = await hashPassword(new_password);

        await sequelize.transaction(async (transaction) => {
            if (otpRecord) {
                await this.otpRepository.update(
                    otpRecord.id,
                    { is_used: true },
                    { transaction }
                );
            }

            await this.userRepository.update(
                user.id,
                {
                    password_hash: passwordHash,
                    must_change_password: false,
                    is_verified: true,
                },
                { transaction }
            );
        });

        return {
            email: user.email,
        };
    }

    async getProfile(userId) {
        const user = await this.userRepository.findByIdWithRoles(userId);
        if (!user) {
            throw new AppError('User not found', STATUS_CODES.NOT_FOUND);
        }

        const roles = (user.roles || []).map((r) => r.name);
        return {
            ...this._sanitizeUser(user, roles),
            developerProfile: user.developerProfile || null,
        };
    }

    async updateProfile(userId, { full_name, email, phone_number, avatar_url }) {
        const user = await this.userRepository.findByIdWithRoles(userId);
        if (!user) {
            throw new AppError('User not found', STATUS_CODES.NOT_FOUND);
        }

        const conflict = await this.userRepository.findOne({
            where: {
                id: { [Op.ne]: userId },
                [Op.or]: [{ email }, { phone_number }],
            },
        });
        if (conflict) {
            throw new AppError(
                'Email or phone number is already in use',
                STATUS_CODES.CONFLICT
            );
        }

        const updates = { full_name, email, phone_number };
        if (avatar_url) {
            updates.avatar_url = avatar_url;
        }

        await this.userRepository.update(userId, updates);
        const updated = await this.userRepository.findByIdWithRoles(userId);
        const roles = (updated.roles || []).map((r) => r.name);
        return this._sanitizeUser(updated, roles);
    }

    async changePassword(userId, { current_password, new_password }) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new AppError('User not found', STATUS_CODES.NOT_FOUND);
        }

        const isValid = await comparePassword(current_password, user.password_hash);
        if (!isValid) {
            throw new AppError('Current password is incorrect', STATUS_CODES.UNAUTHORIZED);
        }

        const passwordHash = await hashPassword(new_password);
        await this.userRepository.update(userId, {
            password_hash: passwordHash,
            must_change_password: false,
        });

        return { id: user.id };
    }
}

module.exports = AuthService;
