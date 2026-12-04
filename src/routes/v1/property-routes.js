const express = require('express');
const { USER_ROLES } = require('../../constants');
const {
    createPropertyController,
    getAllPropertiesController,
    getPropertyByIdController,
    updatePropertyController,
    deletePropertyController,
} = require('../../controllers');
const { AuthMiddlewares, validateRequest } = require('../../middlewares');
const { createPropertySchema, updatePropertySchema } = require('../../validators');

const router = express.Router();

router.use(
    AuthMiddlewares.checkAuth,
    AuthMiddlewares.checkRole(USER_ROLES.DEVELOPER)
);

router.get('/all-properties', getAllPropertiesController);
router.post('/', validateRequest(createPropertySchema), createPropertyController);
router.get('/:id', getPropertyByIdController);
router.patch('/:id', validateRequest(updatePropertySchema), updatePropertyController);
router.put('/:id', validateRequest(updatePropertySchema), updatePropertyController);
router.delete('/:id', deletePropertyController);

module.exports = router;
