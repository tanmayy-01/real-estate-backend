const session = require('express-session');

const SESSION_SECRET = process.env.SESSION_SECRET || 'super_secret_session_key_2026';
const SESSION_MAX_AGE_MS = Number(process.env.SESSION_MAX_AGE_MS) || 24 * 60 * 60 * 1000;

const sessionMiddleware = session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: SESSION_MAX_AGE_MS,
    },
});

module.exports = {
    sessionMiddleware,
};
