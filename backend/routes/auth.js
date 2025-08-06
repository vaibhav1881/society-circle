const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const { 
  validateUserRegistration, 
  validateUserLogin 
} = require('../middlewares/validation');
const {
  signup,
  login,
  getProfile,
  updateProfile,
  updateFcmToken,
  changePassword,
  logout
} = require('../controllers/authController');

// Public routes
router.post('/signup', validateUserRegistration, signup);
router.post('/login', validateUserLogin, login);

// Protected routes
router.get('/me', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.put('/fcm-token', auth, updateFcmToken);
router.put('/change-password', auth, changePassword);
router.post('/logout', auth, logout);

module.exports = router; 