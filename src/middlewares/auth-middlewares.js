
const { STATUS_CODES } = require('../constants');
const { errorResponse } = require('../utils');

const validateRequest = (req, res, next) => {
    const {email, phone_number, password} = req.body;

    if (!email && !phone_number) {
        return res
            .status(STATUS_CODES.BAD_REQUEST)
            .json(errorResponse('Validation error', ['Email/Phone number not found in the incoming request in the correct form']));
    }

    if (!password) {
        return res
            .status(STATUS_CODES.BAD_REQUEST)
            .json(errorResponse('Validation error', ['Password not found in the incoming request in the correct form']));
    }

    next();
}

module.exports = {
    validateRequest
}