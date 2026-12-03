const renderHome = (req, res) => {
    const user = {
        name: req.user?.full_name || req.user?.email || 'User',
        email: req.user?.email || '',
        role: req.user?.role || '',
    };
    return res.render('index', { user });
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
    const backUrl = purpose === 'password_reset' ? '/forgot-password' : '/login';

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

module.exports = {
    renderHome,
    renderLogin,
    renderSignup,
    renderForgotPassword,
    renderVerifyOtp,
    renderResetPassword,
};
