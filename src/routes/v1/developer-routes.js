const express = require('express');
const { USER_ROLES } = require('../../constants');
const { DeveloperController } = require('../../controllers');
const { AuthMiddlewares, validateRequest } = require('../../middlewares');
const {
    developerProfileSchema,
    developerDocumentsSchema,
} = require('../../validators');

const router = express.Router();

router.use(
    AuthMiddlewares.checkAuth,
    AuthMiddlewares.checkRole(USER_ROLES.DEVELOPER)
);

router.post(
    '/profile',
    validateRequest(developerProfileSchema),
    DeveloperController.submitProfessionalInfo
);

router.post(
    '/documents',
    validateRequest(developerDocumentsSchema),
    DeveloperController.uploadDocuments
);

router.get('/onboarding-status', DeveloperController.getOnboardingStatus);

module.exports = router;
