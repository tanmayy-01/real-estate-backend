const express = require('express');
const { USER_ROLES } = require('../../constants');
const {
    createPropertyController,
    getAllPropertiesController,
    getPropertyByIdController,
    updatePropertyController,
    deletePropertyController,
} = require('../../controllers');
const { AuthMiddlewares, validateRequest, uploadPropertyFiles } = require('../../middlewares');
const { createPropertySchema, updatePropertySchema } = require('../../validators');

const router = express.Router();

router.use(
    AuthMiddlewares.checkAuth,
    AuthMiddlewares.checkRole(USER_ROLES.DEVELOPER)
);

router.get('/', getAllPropertiesController);
router.post('/', uploadPropertyFiles, validateRequest(createPropertySchema), createPropertyController);
router.get('/:id', getPropertyByIdController);
router.patch('/:id', uploadPropertyFiles, validateRequest(updatePropertySchema), updatePropertyController);
router.delete('/:id', deletePropertyController);

module.exports = router;
