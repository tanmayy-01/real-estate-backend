const express = require('express');
const { AuthController } = require('../../controllers');
const { AuthMiddlewares, validateRequest, uploadDeveloperFiles } = require('../../middlewares');
const {
    signupSchema,
    verifyOtpSchema,
    resendOtpSchema,
    loginSchema,
    resetPasswordSchema,
    updateProfileSchema,
    changePasswordSchema,
} = require('../../validators');

const router = express.Router();

router.post('/signup', validateRequest(signupSchema), AuthController.signup);
router.post('/login', validateRequest(loginSchema), AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/verify-otp', validateRequest(verifyOtpSchema), AuthController.verifyOtp);
router.post('/resend-otp', validateRequest(resendOtpSchema), AuthController.resendOtp);
router.post('/reset-password', validateRequest(resetPasswordSchema), AuthController.resetPassword);
router.put(
    '/profile',
    AuthMiddlewares.checkAuth,
    uploadDeveloperFiles,
    validateRequest(updateProfileSchema),
    AuthController.updateProfile
);
router.put(
    '/change-password',
    AuthMiddlewares.checkAuth,
    validateRequest(changePasswordSchema),
    AuthController.changePassword
);

module.exports = router;
