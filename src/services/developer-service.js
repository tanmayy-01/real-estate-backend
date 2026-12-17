const { sequelize } = require('../models');
const { STATUS_CODES, COMPANY_TYPES, STATUS, USER_ROLES } = require('../constants');
const {
    UserRepository,
    DeveloperRepository,
    DeveloperDocumentRepository,
} = require('../repositories');
const { AppError } = require('../utils');

class DeveloperService {
    constructor() {
        this.userRepository = new UserRepository();
        this.developerRepository = new DeveloperRepository();
        this.developerDocumentRepository = new DeveloperDocumentRepository();
    }

    async _ensureVerifiedDeveloper(userId, transaction) {
        const user = await this.userRepository.findByIdWithRoles(userId, { transaction });
        if (!user) {
            throw new AppError('User not found', STATUS_CODES.NOT_FOUND);
        }

        const roles = (user.roles || []).map((r) => r.name);
        if (!roles.includes(USER_ROLES.DEVELOPER)) {
            throw new AppError(
                'Only users with the developer role can access developer onboarding',
                STATUS_CODES.FORBIDDEN
            );
        }

        if (!user.is_verified) {
            throw new AppError(
                'Please verify your email via OTP before completing developer onboarding',
                STATUS_CODES.FORBIDDEN
            );
        }

        return user;
    }

    /**
     * Step 3: Save developer professional details.
     */
    async submitProfessionalInfo(userId, data) {
        await this._ensureVerifiedDeveloper(userId);

        const existingProfile = await this.developerRepository.findByDeveloperId(userId);
        if (existingProfile) {
            throw new AppError(
                'Developer professional profile already exists',
                STATUS_CODES.CONFLICT
            );
        }

        const profile = await this.developerRepository.create({
            developer_id: userId,
            type: data.type,
            company_name:
                data.type === COMPANY_TYPES.COMPANY
                    ? data.company_name
                    : data.company_name || null,
            registration_number: data.registration_number,
            experience_level: data.experience_level,
            location: data.location,
        });

        return {
            profile,
            next_step: 'document_upload',
        };
    }

    async updateProfessionalInfo(userId, data) {
        await this._ensureVerifiedDeveloper(userId);

        const existingProfile = await this.developerRepository.findByDeveloperId(userId);
        if (!existingProfile) {
            throw new AppError(
                'Developer professional profile not found',
                STATUS_CODES.NOT_FOUND
            );
        }

        return await this.developerRepository.update(userId, {
            type: data.type,
            company_name:
                data.type === COMPANY_TYPES.COMPANY
                    ? data.company_name
                    : data.company_name || null,
            registration_number: data.registration_number,
            experience_level: data.experience_level,
            location: data.location,
        });
    }

    /**
     * Step 4: Upload verification documents (and optional profile photo) for the developer.
     */
    async uploadDocuments(userId, documents, avatarUrl = null) {
        const createdDocuments = await sequelize.transaction(async (transaction) => {
            await this._ensureVerifiedDeveloper(userId, transaction);

            const profile = await this.developerRepository.findByDeveloperId(
                userId,
                { transaction }
            );
            if (!profile) {
                throw new AppError(
                    'Please submit professional information before uploading documents',
                    STATUS_CODES.BAD_REQUEST
                );
            }

            const records = documents.map((doc) => ({
                developer_id: userId,
                document_category: doc.document_category,
                gov_id_type: doc.gov_id_type || null,
                file_url: doc.file_url,
                verification_status: STATUS.PENDING,
            }));

            const docs = await this.developerDocumentRepository.bulkCreate(records, {
                transaction,
            });

            if (avatarUrl) {
                await this.userRepository.update(
                    userId,
                    { avatar_url: avatarUrl },
                    { transaction }
                );
            }

            return docs;
        });

        return {
            documents: createdDocuments,
            avatar_url: avatarUrl || null,
            next_step: 'completed',
        };
    }

    /**
     * Retrieve current developer onboarding progress.
     */
    async getOnboardingStatus(userId) {
        const user = await this._ensureVerifiedDeveloper(userId);
        const profile = user.developerProfile || null;
        const documents = profile
            ? await this.developerDocumentRepository.findByDeveloperId(userId)
            : [];

        let nextStep = 'completed';
        if (!profile) {
            nextStep = 'professional_info';
        } else if (documents.length === 0) {
            nextStep = 'document_upload';
        }

        return {
            is_verified: Boolean(user.is_verified),
            has_profile: Boolean(profile),
            documents_count: documents.length,
            next_step: nextStep,
            profile,
            documents,
        };
    }
}

module.exports = DeveloperService;
