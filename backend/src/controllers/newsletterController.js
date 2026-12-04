const Newsletter = require('../models/Newsletter');
const asyncHandler = require('../utils/asyncHandler');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const subscribe = asyncHandler(async (req, res) => {
  const email = (req.body?.email || '').trim().toLowerCase();
  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({
      success: false,
      errors: 'Please provide a valid email address',
    });
  }

  const existing = await Newsletter.findOne({ email });
  if (existing) {
    return res.status(200).json({
      success: true,
      alreadySubscribed: true,
      message: 'Email is already subscribed to the newsletter',
    });
  }

  const subscriber = await Newsletter.create({ email });
  return res.status(201).json({
    success: true,
    message: 'Subscribed to newsletter successfully',
    subscriber,
  });
});

const listSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await Newsletter.find({}).sort({ subscribedAt: -1 });
  return res.json({ success: true, subscribers });
});

module.exports = { subscribe, listSubscribers };
