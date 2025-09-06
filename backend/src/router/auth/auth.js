const express = require('express');
const { register, login, getMe, updateProfile, changePassword } = require('../../controllers/authControllers/authController');
// const { authenticateRequest } = require('../../middleware/auth-middleware/middleware');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
// router.get('/me', authenticateRequest, getMe);
// router.put('/profile', authenticateRequest, updateProfile);
// router.put('/change-password', authenticateRequest, changePassword);

module.exports = router;
