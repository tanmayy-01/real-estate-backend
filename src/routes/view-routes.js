const express = require('express');
const { ViewController } = require('../controllers');
const { AuthMiddlewares } = require('../middlewares');

const router = express.Router();

router.get('/', AuthMiddlewares.requireViewAuth, ViewController.renderHome);
router.get('/login', ViewController.renderLogin);
router.get('/signup', ViewController.renderSignup);
router.get('/forgot-password', ViewController.renderForgotPassword);
router.get('/verify-otp', ViewController.renderVerifyOtp);
router.get('/reset-password', AuthMiddlewares.requireResetAuth, ViewController.renderResetPassword);
router.get('/professional-info', AuthMiddlewares.requireViewAuth, ViewController.renderProfessionalInfo);
router.get('/document-upload', AuthMiddlewares.requireViewAuth, ViewController.renderDocumentUpload);

router.get('/dashboard', AuthMiddlewares.requireViewAuth, ViewController.renderHome);
router.get('/properties', AuthMiddlewares.requireViewAuth, ViewController.renderProperties);
router.get('/add-property', AuthMiddlewares.requireViewAuth, ViewController.renderAddProperty);
router.get('/properties/:id/edit', AuthMiddlewares.requireViewAuth, ViewController.renderEditProperty);
router.get('/properties/:id', AuthMiddlewares.requireViewAuth, ViewController.renderPropertyDetail);
router.get('/staff', AuthMiddlewares.requireViewAuth, ViewController.renderStaff);
router.get('/facility', AuthMiddlewares.requireViewAuth, ViewController.renderFacilityCompanies);
router.get('/facility/add', AuthMiddlewares.requireViewAuth, ViewController.renderAddFacilityCompany);
router.get('/facility/:id/edit', AuthMiddlewares.requireViewAuth, ViewController.renderEditFacilityCompany);
router.get('/account', AuthMiddlewares.requireViewAuth, ViewController.renderAccount);

module.exports = router;
