module.exports = {
    ...require('./common/auth'),
    ...require('./common/response'),
    AppError: require('./error/app-error')
}