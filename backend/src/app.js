const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { UPLOAD_DIR } = require('./middleware/upload');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const uploadRoutes = require('./routes/uploadRoutes');
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const promoRoutes = require('./routes/promoRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');

const app = express();

const FRONTEND_DIST = path.join(__dirname, '../../frontend/dist');
const FRONTEND_INDEX = path.join(FRONTEND_DIST, 'index.html');

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(express.json());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/images', express.static(UPLOAD_DIR));

app.use(uploadRoutes);
app.use(productRoutes);
app.use(authRoutes);
app.use(cartRoutes);
app.use(orderRoutes);
app.use(promoRoutes);
app.use(newsletterRoutes);

if (fs.existsSync(FRONTEND_INDEX)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/images/')) {
      return next();
    }
    return res.sendFile(FRONTEND_INDEX);
  });
} else {
  app.get('/', (req, res) => {
    res.json({ success: true, message: 'Shopper Express API is Running' });
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
