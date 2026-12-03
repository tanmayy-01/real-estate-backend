const { STATUS_CODES, OTP_PURPOSES } = require('../constants');
const { errorResponse, verifyToken } = require('../utils');

const parseCookies = (cookieHeader = '') => {
    const cookies = {};
    for (const pair of cookieHeader.split(';')) {
        const idx = pair.indexOf('=');
        if (idx === -1) continue;
        const key = pair.slice(0, idx).trim();
        const value = pair.slice(idx + 1).trim();
        if (key) {
            cookies[key] = decodeURIComponent(value);
        }
    }
    return cookies;
};

const extractToken = (req) => {
    const authHeader = req.headers['authorization'] || req.headers['x-access-token'];
    if (authHeader) {
        return authHeader.startsWith('Bearer ')
            ? authHeader.split(' ')[1]
            : authHeader;
    }

    const cookies = parseCookies(req.headers.cookie);
    return cookies.auth_token || null;
};

const checkAuth = (req, res, next) => {
    try {
        const token = extractToken(req);

        if (!token) {
            return res
                .status(STATUS_CODES.UNAUTHORIZED)
                .json(errorResponse('Authentication failed', ['Missing authentication token in request header']));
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

const requireViewAuth = (req, res, next) => {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.redirect('/login');
        }

        req.user = verifyToken(token);
        next();
    } catch (error) {
        res.clearCookie('auth_token');
        return res.redirect('/login');
    }
};

const requireResetAuth = (req, res, next) => {
    try {
        const cookies = parseCookies(req.headers.cookie);
        const resetToken = cookies.reset_token;
        if (!resetToken) {
            return res.redirect('/forgot-password');
        }

        const decoded = verifyToken(resetToken);
        if (decoded.purpose !== OTP_PURPOSES.PASSWORD_RESET) {
            res.clearCookie('reset_token');
            return res.redirect('/forgot-password');
        }

        req.resetUser = decoded;
        next();
    } catch (error) {
        res.clearCookie('reset_token');
        return res.redirect('/forgot-password');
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
    parseCookies,
    checkAuth,
    requireViewAuth,
    requireResetAuth,
    checkRole
};
