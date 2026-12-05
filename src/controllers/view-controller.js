const { USER_ROLES } = require('../constants');
const { getPropertyCountService } = require('../services');

const isDeveloper = (user) => {
    const roles = Array.isArray(user?.roles)
        ? user.roles
        : user?.role
            ? [user.role]
            : [];
    return roles.includes(USER_ROLES.DEVELOPER);
};

const renderHome = async (req, res, next) => {
    try {
        const user = {
            name: req.user?.full_name || req.user?.email || 'User',
            email: req.user?.email || '',
            role: req.user?.role || '',
        };
        const developerId = isDeveloper(req.user) ? req.user.id : null;
        const totalProperties = await getPropertyCountService(developerId);
        return res.render('dashboard', { user, totalProperties });
    } catch (error) {
        next(error);
    }
}; 

const renderLogin = (req, res) => {
    return res.render('login', { error: null });
};

const renderSignup = (req, res) => {
    return res.render('signup', { error: null });
};

const renderForgotPassword = (req, res) => {
    return res.render('forgot-password', { error: null });
};

const renderVerifyOtp = (req, res) => {
    const email = req.query.email || '';
    const purpose = req.query.purpose === 'password_reset'
        ? 'password_reset'
        : 'email_verification';
    const backUrl = purpose === 'password_reset' ? '/forgot-password' : '/signup';

    return res.render('verify-otp', {
        email,
        purpose,
        backUrl,
        error: null,
    });
};

const renderResetPassword = (req, res) => {
    return res.render('reset-password', { error: null });
};

const renderProfessionalInfo = (req, res) => {
    if (!isDeveloper(req.user)) {
        return res.redirect('/');
    }
    return res.render('professional-info', { error: null });
};

const renderDocumentUpload = (req, res) => {
    if (!isDeveloper(req.user)) {
        return res.redirect('/');
    }
    return res.render('document-upload', { error: null });
};

const renderProperties = (req, res) => {
    return res.render('properties', { user: req.user });
};

module.exports = {
    renderHome,
    renderLogin,
    renderSignup,
    renderForgotPassword,
    renderVerifyOtp,
    renderResetPassword,
    renderProfessionalInfo,
    renderDocumentUpload,
    renderProperties,
};
