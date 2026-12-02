const { STATUS_CODES } = require('../constants');
const { AuthService } = require('../services');
const { successResponse } = require('../utils');

const authService = new AuthService();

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
        return res
            .status(STATUS_CODES.OK)
            .json(successResponse('Login successful', result));
    } catch (error) {
        next(error);
    }
};

module.exports = {
    signup,
    verifyOtp,
    resendOtp,
    login,
};
