module.exports = {
    AuthMiddlewares: require('./auth-middlewares'),
    validateRequest: require('./validate-middleware'),
    uploadDeveloperFiles: require('./upload-middleware').uploadDeveloperFiles,
    errorHandler: require('./error-middleware'),
};
