const express = require('express');
const { AuthController } = require('../../controllers');
const { validateRequest } = require('../../middlewares');
const {
    signupSchema,
    verifyOtpSchema,
    resendOtpSchema,
    loginSchema,
    resetPasswordSchema,
} = require('../../validators');

const router = express.Router();

router.post('/signup', validateRequest(signupSchema), AuthController.signup);
router.post('/login', validateRequest(loginSchema), AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/verify-otp', validateRequest(verifyOtpSchema), AuthController.verifyOtp);
router.post('/resend-otp', validateRequest(resendOtpSchema), AuthController.resendOtp);
router.post('/reset-password', validateRequest(resetPasswordSchema), AuthController.resetPassword);

module.exports = router;
