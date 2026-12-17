const { STATUS_CODES } = require('../constants');
const { DeveloperService } = require('../services');
const { successResponse } = require('../utils');

const developerService = new DeveloperService();

const submitProfessionalInfo = async (req, res, next) => {
    try {
        const result = await developerService.submitProfessionalInfo(
            req.user.id,
            req.body
        );
        return res
            .status(STATUS_CODES.CREATED)
            .json(
                successResponse(
                    'Developer professional information saved successfully',
                    result
                )
            );
    } catch (error) {
        next(error);
    }
};

const uploadDocuments = async (req, res, next) => {
    try {
        const result = await developerService.uploadDocuments(
            req.user.id,
            req.body.documents,
            req.body.avatar_url
        );
        return res
            .status(STATUS_CODES.CREATED)
            .json(
                successResponse(
                    'Developer documents uploaded successfully',
                    result
                )
            );
    } catch (error) {
        next(error);
    }
};

const getOnboardingStatus = async (req, res, next) => {
    try {
        const result = await developerService.getOnboardingStatus(req.user.id);
        return res
            .status(STATUS_CODES.OK)
            .json(
                successResponse(
                    'Developer onboarding status fetched successfully',
                    result
                )
            );
    } catch (error) {
        next(error);
    }
};

const updateProfessionalInfo = async (req, res, next) => {
    try {
        const result = await developerService.updateProfessionalInfo(
            req.user.id,
            req.body
        );
        return res
            .status(STATUS_CODES.OK)
            .json(
                successResponse(
                    'Developer business details updated successfully',
                    result
                )
            );
    } catch (error) {
        next(error);
    }
};

module.exports = {
    submitProfessionalInfo,
    updateProfessionalInfo,
    uploadDocuments,
    getOnboardingStatus,
};
