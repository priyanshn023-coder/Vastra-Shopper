const PromoCode = require('../models/PromoCode');

const calculatePromoDiscount = async (code, subtotal) => {
  if (!code) return { discount: 0, promoCode: null };

  const promo = await PromoCode.findOne({
    code: String(code).trim().toUpperCase(),
    isActive: true,
  });

  if (!promo) {
    const err = new Error('Invalid or inactive promo code');
    err.statusCode = 400;
    throw err;
  }

  if (promo.expiresAt && promo.expiresAt < new Date()) {
    const err = new Error('Promo code has expired');
    err.statusCode = 400;
    throw err;
  }

  if (subtotal < promo.minOrderAmount) {
    const err = new Error(
      `Minimum order amount of $${promo.minOrderAmount} required for this promo code`
    );
    err.statusCode = 400;
    throw err;
  }

  const rawDiscount =
    promo.discountType === 'percentage'
      ? (subtotal * promo.discountValue) / 100
      : promo.discountValue;

  const discount = Number(Math.min(subtotal, rawDiscount).toFixed(2));
  return { discount, promoCode: promo.code };
};

module.exports = { calculatePromoDiscount };
