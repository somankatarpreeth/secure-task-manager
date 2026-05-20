const express = require('express');
const authController = require('../controllers/auth.controller');
const validate = require('../middleware/validate.middleware');
const { registerSchema, loginSchema } = require('../models/user.model');
const { authenticateJWT } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @route POST /api/v1/auth/register
 * @desc Register a new user and generate access token
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * @route POST /api/v1/auth/login
 * @desc Authenticate user and generate access token
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @route GET /api/v1/auth/profile
 * @desc Get details of the currently authenticated user
 */
router.get('/profile', authenticateJWT, authController.getProfile);

module.exports = router;
