const express = require('express');
const { upload } = require('../middleware/upload');

const router = express.Router();

const uploadSingleImage = (req, res, next) => {
  upload.fields([
    { name: 'product', maxCount: 1 },
    { name: 'image', maxCount: 1 },
  ])(req, res, (err) => {
    if (err) return next(err);
    const file = req.files?.product?.[0] || req.files?.image?.[0];
    if (!file) {
      return res.status(400).json({
        success: 0,
        errors: 'No image file uploaded (use form field "product" or "image")',
      });
    }
    const baseUrl =
      process.env.SERVER_URL || `${req.protocol}://${req.get('host')}`;
    return res.json({
      success: 1,
      image_url: `${baseUrl}/images/${file.filename}`,
    });
  });
};

router.post('/upload', uploadSingleImage);
router.post('/api/upload', uploadSingleImage);

module.exports = router;
