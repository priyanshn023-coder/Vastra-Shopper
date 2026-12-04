const express = require('express');
const {
  applyPromoCode,
  listPromoCodes,
  createPromoCode,
} = require('../controllers/promoController');
const { fetchUser, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/applypromo', applyPromoCode);
router.post('/api/promos/apply', applyPromoCode);
router.get('/api/promos', fetchUser, requireAdmin, listPromoCodes);
router.post('/api/promos', fetchUser, requireAdmin, createPromoCode);

module.exports = router;
