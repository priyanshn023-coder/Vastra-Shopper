const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const updateUserCart = async (userId, itemId, delta) => {
  if (itemId === undefined || itemId === null || itemId === '') {
    const err = new Error('itemId is required');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const key = String(itemId);
  const current = Number(user.cartData?.[key] || 0);
  const nextQty = Math.max(0, current + delta);

  const nextCart = { ...(user.cartData || {}) };
  if (nextQty === 0) {
    delete nextCart[key];
  } else {
    nextCart[key] = nextQty;
  }

  user.cartData = nextCart;
  user.markModified('cartData');
  await user.save();
  return user.cartData;
};

const addToCart = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const quantity = Number(body.quantity ?? 1);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return res.status(400).json({ success: false, errors: 'Invalid quantity' });
  }

  const cartData = await updateUserCart(req.user.id, body.itemId, quantity);
  return res.json({ success: true, message: 'Added', cartData });
});

const removeFromCart = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const quantity = Number(body.quantity ?? 1);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return res.status(400).json({ success: false, errors: 'Invalid quantity' });
  }

  const cartData = await updateUserCart(req.user.id, body.itemId, -quantity);
  return res.json({ success: true, message: 'Removed', cartData });
});

const clearCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, errors: 'User not found' });
  }
  user.cartData = {};
  user.markModified('cartData');
  await user.save();
  return res.json({ success: true, cartData: {} });
});

const getCartRaw = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, errors: 'User not found' });
  }
  return res.json(user.cartData || {});
});

const getCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, errors: 'User not found' });
  }
  return res.json({ success: true, cartData: user.cartData || {} });
});

module.exports = { addToCart, removeFromCart, clearCart, getCartRaw, getCart };
