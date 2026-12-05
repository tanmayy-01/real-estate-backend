module.exports = {
    CrudRepository: require('./crud-repository'),
    UserRepository: require('./user-repository'),
    RoleRepository: require('./role-repository'),
    UserRoleRepository: require('./user-role-repository'),
    OtpRepository: require('./otp-repository'),
    DeveloperRepository: require('./developer-repository'),
    DeveloperDocumentRepository: require('./developer-document-repository'),
    ...require('./property-repository'),
    ...require('./property-config-repository'),
};
