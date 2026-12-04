const express = require('express');
const {
  addToCart,
  removeFromCart,
  clearCart,
  getCartRaw,
  getCart,
} = require('../controllers/cartController');
const { fetchUser } = require('../middleware/auth');

const router = express.Router();

// Reference-compatible routes
router.post('/addtocart', fetchUser, addToCart);
router.post('/removefromcart', fetchUser, removeFromCart);
router.post('/getcart', fetchUser, getCartRaw);

// RESTful API routes
router.get('/api/cart', fetchUser, getCart);
router.post('/api/cart/add', fetchUser, addToCart);
router.post('/api/cart/remove', fetchUser, removeFromCart);
router.delete('/api/cart', fetchUser, clearCart);

module.exports = router;
