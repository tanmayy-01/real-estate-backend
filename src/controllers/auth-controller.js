const { STATUS_CODES } = require('../constants');
const { AuthService } = require('../services');
const { successResponse } = require('../utils');

const authService = new AuthService();

const saveUserSession = (req, user) =>
    new Promise((resolve, reject) => {
        if (!req.session) return resolve();
        const sessionUser = {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.roles?.[0] || null,
            roles: user.roles || [],
        };
        req.session.regenerate((regenErr) => {
            if (regenErr) return reject(regenErr);
            req.session.user = sessionUser;
            req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
        });
    });

const saveResetSession = (req, email) =>
    new Promise((resolve, reject) => {
        if (!req.session) return resolve();
        req.session.resetEmail = email;
        req.session.save((err) => (err ? reject(err) : resolve()));
    });

const signup = async (req, res, next) => {
    try {
        const result = await authService.signup(req.body);
        return res
            .status(STATUS_CODES.CREATED)
            .json(
                successResponse(
                    'Signup successful. Please verify your email with the OTP sent.',
                    result
                )
            );
    } catch (error) {
        next(error);
    }
};

const verifyOtp = async (req, res, next) => {
    try {
        const result = await authService.verifyOtp(req.body);
        if (result.next_step === 'reset_password') {
            await saveResetSession(req, result.email);
        } else if (result.user) {
            await saveUserSession(req, result.user);
        }
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('OTP verified successfully', result));
    } catch (error) {
        next(error);
    }
};

const resendOtp = async (req, res, next) => {
    try {
        const result = await authService.resendOtp(req.body);
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('OTP sent successfully', result));
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const result = await authService.login(req.body);
        await saveUserSession(req, result.user);
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Login successful', result));
    } catch (error) {
        next(error);
    }
};

const logout = (req, res, next) => {
    if (!req.session) {
        res.clearCookie('connect.sid');
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Logged out successfully'));
    }
    req.session.destroy((err) => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Logged out successfully'));
    });
};

const resetPassword = async (req, res, next) => {
    try {
        const sessionEmail = req.session?.resetEmail;
        const result = await authService.resetPassword({
            ...req.body,
            session_email: sessionEmail,
        });
        if (req.session?.resetEmail) {
            delete req.session.resetEmail;
            await new Promise((resolve) => req.session.save(() => resolve()));
        }
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Password reset successful', result));
    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const user = await authService.updateProfile(req.user.id, req.body);
        if (req.session?.user) {
            req.session.user = {
                ...req.session.user,
                full_name: user.full_name,
                email: user.email,
            };
            await new Promise((resolve) => req.session.save(() => resolve()));
        }
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Profile updated successfully', user));
    } catch (error) {
        next(error);
    }
};

const changePassword = async (req, res, next) => {
    try {
        const result = await authService.changePassword(req.user.id, req.body);
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Password changed successfully', result));
    } catch (error) {
        next(error);
    }
};

module.exports = {
    signup,
    verifyOtp,
    resendOtp,
    login,
    logout,
    resetPassword,
    updateProfile,
    changePassword,
};
