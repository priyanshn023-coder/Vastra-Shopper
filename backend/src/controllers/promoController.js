const PromoCode = require('../models/PromoCode');
const { calculatePromoDiscount } = require('../utils/promo');
const asyncHandler = require('../utils/asyncHandler');

const applyPromoCode = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body || {};
  if (!code) {
    return res.status(400).json({ success: false, errors: 'Promo code is required' });
  }

  const numericSubtotal = Number(subtotal);
  if (!Number.isFinite(numericSubtotal) || numericSubtotal < 0) {
    return res.status(400).json({ success: false, errors: 'Invalid subtotal' });
  }

  const { discount, promoCode } = await calculatePromoDiscount(code, numericSubtotal);
  const finalTotal = Number(Math.max(0, numericSubtotal - discount).toFixed(2));

  return res.json({
    success: true,
    code: promoCode,
    discount,
    finalTotal,
  });
});

const listPromoCodes = asyncHandler(async (req, res) => {
  const promoCodes = await PromoCode.find({}).sort({ createdAt: -1 });
  return res.json({ success: true, promoCodes });
});

const createPromoCode = asyncHandler(async (req, res) => {
  const { code, discountType, discountValue, minOrderAmount, expiresAt } = req.body || {};
  if (!code || discountValue === undefined) {
    return res
      .status(400)
      .json({ success: false, errors: 'code and discountValue are required' });
  }

  const promoCode = await PromoCode.create({
    code,
    discountType,
    discountValue: Number(discountValue),
    minOrderAmount: minOrderAmount !== undefined ? Number(minOrderAmount) : 0,
    expiresAt: expiresAt || null,
  });

  return res.status(201).json({ success: true, promoCode });
});

module.exports = { applyPromoCode, listPromoCodes, createPromoCode };
