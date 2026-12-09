
const express = require('express');
const { USER_ROLES } = require('../../constants');
const { AuthMiddlewares, validateRequest } = require('../../middlewares');
const { createStaffController } = require('../../controllers');


const router = express.Router();

router.use(
    AuthMiddlewares.checkAuth,
    AuthMiddlewares.checkRole(USER_ROLES.DEVELOPER)
);

router.post('/', createStaffController);
// router.get('/',)

module.exports = router;