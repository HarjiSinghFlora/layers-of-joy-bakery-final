const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

// GET /api/auth/me - get current user profile
router.get('/me', protect, async (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.full_name || req.user.name,
    email: req.user.email,
    role: req.user.role
  });
});

module.exports = router;
