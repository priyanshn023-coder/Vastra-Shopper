const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const findProductByIdentifier = async (identifier) => {
  const numericId = Number(identifier);
  if (!Number.isNaN(numericId)) {
    const byNumId = await Product.findOne({ id: numericId });
    if (byNumId) return byNumId;
  }
  if (/^[0-9a-fA-F]{24}$/.test(String(identifier))) {
    return Product.findById(identifier);
  }
  return null;
};

const getAllProducts = asyncHandler(async (req, res) => {
  const { category, search, sort, available } = req.query;
  const filter = {};

  if (category) {
    filter.category = String(category).toLowerCase();
  }
  if (available !== undefined) {
    filter.available = available === 'true';
  }
  if (search) {
    filter.name = { $regex: String(search).trim(), $options: 'i' };
  }

  let sortOption = { id: 1 };
  if (sort === 'price_asc') sortOption = { new_price: 1 };
  else if (sort === 'price_desc') sortOption = { new_price: -1 };
  else if (sort === 'newest') sortOption = { date: -1, id: -1 };

  const products = await Product.find(filter).sort(sortOption);
  res.json(products);
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await findProductByIdentifier(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, errors: 'Product not found' });
  }
  return res.json({ success: true, product });
});

const getNewCollections = asyncHandler(async (req, res) => {
  const products = await Product.find({ available: true })
    .sort({ date: -1, id: -1 })
    .limit(8);
  res.json(products);
});

const getPopularInWomen = asyncHandler(async (req, res) => {
  const products = await Product.find({ category: 'women', available: true })
    .sort({ id: 1 })
    .limit(4);
  res.json(products);
});

const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await findProductByIdentifier(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, errors: 'Product not found' });
  }

  const related = await Product.find({
    category: product.category,
    id: { $ne: product.id },
    available: true,
  })
    .sort({ id: 1 })
    .limit(4);

  return res.json({ success: true, products: related });
});

const addProduct = asyncHandler(async (req, res) => {
  const lastProduct = await Product.findOne().sort({ id: -1 }).select('id');
  const nextId = lastProduct ? lastProduct.id + 1 : 1;

  const {
    name,
    description,
    image,
    category,
    sizes,
    tags,
    new_price,
    old_price,
    stock,
    available,
  } = req.body || {};

  if (!name || !image || !category || new_price === undefined || old_price === undefined) {
    return res.status(400).json({
      success: false,
      errors: 'name, image, category, new_price, and old_price are required',
    });
  }

  const parsedNewPrice = Number(new_price);
  const parsedOldPrice = Number(old_price);
  if (!Number.isFinite(parsedNewPrice) || !Number.isFinite(parsedOldPrice)) {
    return res.status(400).json({
      success: false,
      errors: 'new_price and old_price must be valid numbers',
    });
  }

  const product = await Product.create({
    id: nextId,
    name,
    description,
    image,
    category,
    sizes,
    tags,
    new_price: parsedNewPrice,
    old_price: parsedOldPrice,
    stock: stock !== undefined ? Number(stock) : undefined,
    available: available !== undefined ? Boolean(available) : undefined,
  });

  return res.status(201).json({
    success: true,
    name: product.name,
    product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await findProductByIdentifier(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, errors: 'Product not found' });
  }

  const updatableFields = [
    'name',
    'description',
    'image',
    'category',
    'sizes',
    'tags',
    'new_price',
    'old_price',
    'stock',
    'available',
  ];

  const updates = req.body || {};
  for (const field of updatableFields) {
    if (updates[field] !== undefined) {
      product[field] = updates[field];
    }
  }

  await product.save();
  return res.json({ success: true, product });
});

const removeProduct = asyncHandler(async (req, res) => {
  const targetId = req.params.id ?? req.body?.id;
  if (targetId === undefined) {
    return res.status(400).json({ success: false, errors: 'Product id is required' });
  }

  const product = await findProductByIdentifier(targetId);
  if (!product) {
    return res.status(404).json({ success: false, errors: 'Product not found' });
  }

  await product.deleteOne();
  return res.json({
    success: true,
    name: product.name,
  });
});

module.exports = {
  getAllProducts,
  getProductById,
  getNewCollections,
  getPopularInWomen,
  getRelatedProducts,
  addProduct,
  updateProduct,
  removeProduct,
};
