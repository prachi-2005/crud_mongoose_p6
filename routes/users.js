const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');
const { registerUser, loginUser } = require('../validators/userValidator');
const userController = require('../controllers/userController');

// POST /api/users/register — create new user
router.post('/register', validate(registerUser), userController.register);

// POST /api/users/login — authenticate user
router.post('/login', validate(loginUser), userController.login);

// GET /api/users/profile — get current user profile (auth required)
router.get('/profile', auth, userController.getProfile);

module.exports = router;
