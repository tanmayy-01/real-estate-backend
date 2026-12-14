const express = require('express');
const { InfoController } = require('../../controllers');
const authRoutes = require('./auth-routes');
const developerRoutes = require('./developer-routes');
const propertyRoutes = require('./property-routes');
const staffRoutes = require('./staff-routes')
const facilityCompanyRoutes = require('./facility-company-routes');

const router = express.Router();

router.get('/info', InfoController.info);
router.use('/auth', authRoutes);
router.use('/developers', developerRoutes);
router.use('/properties', propertyRoutes);
router.use('/staff', staffRoutes);
router.use('/facility-companies', facilityCompanyRoutes);

module.exports = router;
