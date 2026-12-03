const multer = require('multer');
const { STATUS_CODES } = require('../constants');
const { Logger } = require('../config');
const { AppError, errorResponse } = require('../utils');

const errorHandler = (err, req, res, next) => {
    if (err instanceof AppError) {
        return res
            .status(err.statusCode || STATUS_CODES.INTERNAL_SERVER_ERROR)
            .json(errorResponse(err.message, [err.explanation || err.message]));
    }

    if (err instanceof multer.MulterError) {
        const message =
            err.code === 'LIMIT_FILE_SIZE'
                ? 'Uploaded file exceeds the 10 MB size limit'
                : err.message;
        return res
            .status(STATUS_CODES.BAD_REQUEST)
            .json(errorResponse('File upload error', [message]));
    }

    if (err?.name === 'SequelizeUniqueConstraintError') {
        const details = err.errors?.map((e) => e.message) || ['Duplicate resource value'];
        return res
            .status(STATUS_CODES.CONFLICT)
            .json(errorResponse('Conflict error', details));
    }

    if (err?.name === 'SequelizeValidationError') {
        const details = err.errors?.map((e) => e.message) || ['Validation error'];
        return res
            .status(STATUS_CODES.BAD_REQUEST)
            .json(errorResponse('Validation error', details));
    }

    Logger.error(err?.stack || err?.message || 'Unhandled server error');
    return res
        .status(STATUS_CODES.INTERNAL_SERVER_ERROR)
        .json(errorResponse('Internal server error', ['Something went wrong']));
};

module.exports = errorHandler;
