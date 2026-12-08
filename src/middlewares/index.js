module.exports = {
    AuthMiddlewares: require('./auth-middlewares'),
    validateRequest: require('./validate-middleware'),
    uploadDeveloperFiles: require('./upload-middleware').uploadDeveloperFiles,
    uploadPropertyFiles: require('./upload-middleware').uploadPropertyFiles,
    errorHandler: require('./error-middleware'),
};
