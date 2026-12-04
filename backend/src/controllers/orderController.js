const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { calculatePromoDiscount } = require('../utils/promo');

const placeOrder = asyncHandler(async (req, res) => {
  const { billingDetails, orderItems, promoCode, paymentMethod } = req.body || {};

  const requiredFields = [
    'fullName',
    'phone',
    'email',
    'address',
    'cityState',
    'zipCode',
  ];
  for (const field of requiredFields) {
    if (!billingDetails || !String(billingDetails[field] || '').trim()) {
      return res.status(400).json({
        success: false,
        errors: `Billing detail "${field}" is required`,
      });
    }
  }

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return res.status(400).json({
      success: false,
      errors: 'Order must contain at least one item',
    });
  }

  const productIds = orderItems.map((item) => Number(item.productId ?? item.id));
  const products = await Product.find({ id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const verifiedItems = [];
  const totalQtyByProduct = new Map();
  let subtotal = 0;

  for (const item of orderItems) {
    const pid = Number(item.productId ?? item.id);
    const qty = Number(item.quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        errors: `Invalid quantity for product ${pid}`,
      });
    }

    const dbProduct = productMap.get(pid);
    if (!dbProduct) {
      return res.status(404).json({
        success: false,
        errors: `Product ${pid} not found`,
      });
    }

    const cumulativeQty = (totalQtyByProduct.get(pid) || 0) + qty;
    if (!dbProduct.available || dbProduct.stock < cumulativeQty) {
      return res.status(400).json({
        success: false,
        errors: `Insufficient stock for "${dbProduct.name}"`,
      });
    }
    totalQtyByProduct.set(pid, cumulativeQty);

    subtotal += dbProduct.new_price * qty;
    verifiedItems.push({
      productId: dbProduct.id,
      product: dbProduct._id,
      name: dbProduct.name,
      image: dbProduct.image,
      size: item.size || 'M',
      quantity: qty,
      price: dbProduct.new_price,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const { discount, promoCode: appliedCode } = await calculatePromoDiscount(
    promoCode,
    subtotal
  );
  const shippingFee = 0;
  const totalAmount = Number(Math.max(0, subtotal - discount + shippingFee).toFixed(2));

  const order = await Order.create({
    user: req.user?.id || null,
    billingDetails,
    orderItems: verifiedItems,
    subtotal,
    discount,
    promoCode: appliedCode,
    shippingFee,
    totalAmount,
    paymentMethod: paymentMethod || 'cod',
  });

  await Promise.all(
    Array.from(totalQtyByProduct.entries()).map(async ([productId, totalQty]) => {
      const dbProduct = productMap.get(productId);
      dbProduct.stock = Math.max(0, dbProduct.stock - totalQty);
      if (dbProduct.stock === 0) dbProduct.available = false;
      await dbProduct.save();
    })
  );

  if (req.user?.id) {
    await User.findByIdAndUpdate(req.user.id, { cartData: {} });
  }

  return res.status(201).json({ success: true, order });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  return res.json({ success: true, orders });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, errors: 'Order not found' });
  }

  const isOwner = order.user && String(order.user) === String(req.user.id);
  if (req.user.role !== 'admin' && !isOwner) {
    return res.status(403).json({ success: false, errors: 'Access denied' });
  }

  return res.json({ success: true, order });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  return res.json({ success: true, orders });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body || {};
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, errors: 'Order not found' });
  }

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  await order.save();

  return res.json({ success: true, order });
});

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
