module.exports = {
    AuthService: require('./auth-service'),
    DeveloperService: require('./developer-service'),
   ...require('./property-service'),
   ...require('./staff-service'),
   ...require('./facility-company-service'),
};
