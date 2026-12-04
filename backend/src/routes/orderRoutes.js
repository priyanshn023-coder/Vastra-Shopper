const express = require('express');
const {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { fetchUser, optionalAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/placeorder', optionalAuth, placeOrder);
router.post('/api/orders', optionalAuth, placeOrder);
router.get('/api/orders/my', fetchUser, getMyOrders);
router.get('/api/orders', fetchUser, requireAdmin, getAllOrders);
router.get('/api/orders/:id', fetchUser, getOrderById);
router.patch('/api/orders/:id/status', fetchUser, requireAdmin, updateOrderStatus);

module.exports = router;
