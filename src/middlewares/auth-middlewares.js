const { STATUS_CODES } = require('../constants');
const { errorResponse } = require('../utils');

const checkAuth = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res
            .status(STATUS_CODES.UNAUTHORIZED)
            .json(
                errorResponse('Authentication failed', [
                    'Missing or expired authentication session',
                ])
            );
    }

    req.user = req.session.user;
    next();
};

const requireViewAuth = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.redirect('/login');
    }

    req.user = req.session.user;
    next();
};

const requireResetAuth = (req, res, next) => {
    if (!req.session || !req.session.resetEmail) {
        return res.redirect('/forgot-password');
    }

    req.resetEmail = req.session.resetEmail;
    next();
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
                .json(
                    errorResponse('Access forbidden', [
                        'User role is not defined or user is unauthenticated',
                    ])
                );
        }

        const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());
        const hasAllowedRole = userRoles.some((r) =>
            normalizedAllowed.includes(String(r).toLowerCase())
        );

        if (!hasAllowedRole) {
            return res
                .status(STATUS_CODES.FORBIDDEN)
                .json(
                    errorResponse('Access forbidden', [
                        `Role '${userRoles.join(', ')}' is not authorized to access this resource. Allowed roles: ${allowedRoles.join(', ')}`,
                    ])
                );
        }

        next();
    };
};

module.exports = {
    checkAuth,
    requireViewAuth,
    requireResetAuth,
    checkRole,
};
