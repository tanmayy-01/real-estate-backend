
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

const checkAuth = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['x-access-token'];

        if (!authHeader) {
            return res
                .status(STATUS_CODES.UNAUTHORIZED)
                .json(errorResponse('Authentication failed', ['Missing authentication token in request header']));
        }

        const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

        if (!token) {
            return res
                .status(STATUS_CODES.UNAUTHORIZED)
                .json(errorResponse('Authentication failed', ['Invalid token format, expected Bearer <token>']));
        }

        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res
                .status(STATUS_CODES.UNAUTHORIZED)
                .json(errorResponse('Authentication failed', ['JWT token has expired']));
        }
        return res
            .status(STATUS_CODES.UNAUTHORIZED)
            .json(errorResponse('Authentication failed', ['Invalid authentication token']));
    }
};

const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res
                .status(STATUS_CODES.FORBIDDEN)
                .json(errorResponse('Access forbidden', ['User role is not defined or user is unauthenticated']));
        }

        const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());
        const userRole = req.user.role.toLowerCase();

        if (!normalizedAllowed.includes(userRole)) {
            return res
                .status(STATUS_CODES.FORBIDDEN)
                .json(errorResponse('Access forbidden', [
                    `Role '${req.user.role}' is not authorized to access this resource. Allowed roles: ${allowedRoles.join(', ')}`
                ]));
        }

        next();
    };
};

module.exports = {
    validateRequest,
    checkAuth,
    checkRole
}