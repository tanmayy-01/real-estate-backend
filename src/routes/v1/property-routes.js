const express = require('express');
const { USER_ROLES } = require('../../constants');
const { getAllPropertiesController } = require('../../controllers');

const router = express.Router();

router.get('/all-properties', getAllPropertiesController);

module.exports = router;