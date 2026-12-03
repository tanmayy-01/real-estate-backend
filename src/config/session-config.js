const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const { sequelize } = require('../models');

const SESSION_SECRET = process.env.SESSION_SECRET || 'super_secret_session_key_2026';
const SESSION_MAX_AGE_MS = Number(process.env.SESSION_MAX_AGE_MS) || 24 * 60 * 60 * 1000;

const sessionStore = new SequelizeStore({
    db: sequelize,
    table: 'Session',
});

const sessionMiddleware = session({
    secret: SESSION_SECRET,
    store: sessionStore,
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
    sessionStore,
    sessionMiddleware,
};
