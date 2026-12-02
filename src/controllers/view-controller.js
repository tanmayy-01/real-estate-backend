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

const renderForgotPassword = (req, res) => {
    return res.render('forgot-password', { error: null });
};

module.exports = {
    renderHome,
    renderLogin,
    renderForgotPassword,
};
