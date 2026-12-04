const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign(
    { user: { id: user.id, role: user.role } },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const formatUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const signup = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const name = (body.name || body.username || '').trim();
  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      errors: 'Name, email, and password are required',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      errors: 'Password must be at least 6 characters',
    });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({
      success: false,
      errors: 'Existing user found with same email address',
    });
  }

  const user = await User.create({
    name,
    email,
    password,
    cartData: {},
  });

  const token = signToken(user);
  return res.status(201).json({
    success: true,
    token,
    user: formatUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      errors: 'Email and password are required',
    });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, errors: 'Wrong Email Id' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, errors: 'Wrong Password' });
  }

  const token = signToken(user);
  return res.json({
    success: true,
    token,
    user: formatUser(user),
  });
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, errors: 'User not found' });
  }
  return res.json({ success: true, user: formatUser(user) });
});

module.exports = { signup, login, getProfile };
