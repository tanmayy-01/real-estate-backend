const { STATUS_CODES } = require('../constants');
const { errorResponse } = require('../utils');

const validateRequest = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errors = result.error.issues.map((issue) => {
                const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
                return `${path}${issue.message}`;
            });
            return res
                .status(STATUS_CODES.BAD_REQUEST)
                .json(errorResponse('Validation error', errors));
        }

        req.body = result.data;
        next();
    };
};

module.exports = validateRequest;
