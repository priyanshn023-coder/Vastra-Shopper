const express = require('express');
const { signup, login, getProfile } = require('../controllers/authController');
const { fetchUser } = require('../middleware/auth');

const router = express.Router();

// Reference-compatible routes
router.post('/signup', signup);
router.post('/login', login);

// RESTful API routes
router.post('/api/auth/signup', signup);
router.post('/api/auth/login', login);
router.get('/api/auth/me', fetchUser, getProfile);

module.exports = router;
