module.exports = {
    InfoController: require('./info-controller'),
    AuthController: require('./auth-controller'),
    DeveloperController: require('./developer-controller'),
    ViewController: require('./view-controller'),
    ...require('./property-controller'),
    ...require('./staff-controller'),
    ...require('./facility-company-controller'),
};
