module.exports = {
    ...require('./common/auth'),
    ...require('./common/response'),
    ...require('./common/mailer'),
    AppError: require('./error/app-error')
};
