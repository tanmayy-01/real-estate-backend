const { STATUS_CODES } = require('../constants');
const { AuthService } = require('../services');
const { AuthMiddlewares } = require('../middlewares');
const { successResponse } = require('../utils');

const authService = new AuthService();

const AUTH_COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
};

const setAuthCookie = (res, token) => {
    if (token) {
        res.cookie('auth_token', token, AUTH_COOKIE_OPTIONS);
    }
};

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
        if (result.reset_token) {
            res.cookie('reset_token', result.reset_token, {
                httpOnly: true,
                sameSite: 'lax',
                maxAge: 10 * 60 * 1000,
            });
        } else {
            setAuthCookie(res, result.token);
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
        setAuthCookie(res, result.token);
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Login successful', result));
    } catch (error) {
        next(error);
    }
};

const logout = (req, res) => {
    res.clearCookie('auth_token');
    return res
        .status(STATUS_CODES.OK)
        .json(successResponse('Logged out successfully'));
};

const resetPassword = async (req, res, next) => {
    try {
        const cookies = AuthMiddlewares.parseCookies(req.headers.cookie);
        const resetToken = cookies.reset_token || req.body.reset_token;
        const result = await authService.resetPassword({
            ...req.body,
            reset_token: resetToken,
        });
        res.clearCookie('reset_token');
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Password reset successful', result));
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
};
