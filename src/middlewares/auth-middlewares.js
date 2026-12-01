const { STATUS_CODES } = require('../constants');
const { errorResponse, verifyToken } = require('../utils');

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
        const userRoles = Array.isArray(req.user?.roles)
            ? req.user.roles
            : req.user?.role
                ? [req.user.role]
                : [];

        if (!req.user || userRoles.length === 0) {
            return res
                .status(STATUS_CODES.FORBIDDEN)
                .json(errorResponse('Access forbidden', ['User role is not defined or user is unauthenticated']));
        }

        const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());
        const hasAllowedRole = userRoles.some((r) => normalizedAllowed.includes(String(r).toLowerCase()));

        if (!hasAllowedRole) {
            return res
                .status(STATUS_CODES.FORBIDDEN)
                .json(errorResponse('Access forbidden', [
                    `Role '${userRoles.join(', ')}' is not authorized to access this resource. Allowed roles: ${allowedRoles.join(', ')}`
                ]));
        }

        next();
    };
};

module.exports = {
    checkAuth,
    checkRole
};
