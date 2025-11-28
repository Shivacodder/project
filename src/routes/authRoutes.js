
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');
const { auth } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */
router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.post('/refresh', ctrl.refresh);
router.get('/me', auth(true), ctrl.me);

module.exports = router;
