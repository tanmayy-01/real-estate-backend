const express = require('express');
const { ViewController } = require('../controllers');
const { AuthMiddlewares } = require('../middlewares');

const router = express.Router();

router.get('/', AuthMiddlewares.requireViewAuth, ViewController.renderHome);
router.get('/login', ViewController.renderLogin);

module.exports = router;
