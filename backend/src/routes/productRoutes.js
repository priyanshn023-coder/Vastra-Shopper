const express = require('express');
const {
  getAllProducts,
  getProductById,
  getNewCollections,
  getPopularInWomen,
  getRelatedProducts,
  addProduct,
  updateProduct,
  removeProduct,
} = require('../controllers/productController');
const { fetchUser, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Reference-compatible routes
router.get('/allproducts', getAllProducts);
router.get('/newcollections', getNewCollections);
router.get('/popularinwomen', getPopularInWomen);
router.post('/addproduct', addProduct);
router.post('/removeproduct', removeProduct);

// RESTful API routes
router.get('/api/products', getAllProducts);
router.get('/api/products/new-collections', getNewCollections);
router.get('/api/products/popular-women', getPopularInWomen);
router.get('/api/products/:id', getProductById);
router.get('/api/products/:id/related', getRelatedProducts);
router.post('/api/products', fetchUser, requireAdmin, addProduct);
router.put('/api/products/:id', fetchUser, requireAdmin, updateProduct);
router.delete('/api/products/:id', fetchUser, requireAdmin, removeProduct);

module.exports = router;
