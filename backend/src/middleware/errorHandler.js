const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    errors: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, errors: 'Invalid JSON payload' });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, errors: err.message });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, errors: messages.join(', ') });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res
      .status(409)
      .json({ success: false, errors: `Duplicate value for ${field}` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, errors: 'Invalid identifier format' });
  }

  if (err.message && err.message.includes('Only image files')) {
    return res.status(400).json({ success: false, errors: err.message });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    errors: err.message || 'Internal Server Error',
  });
};

module.exports = { notFound, errorHandler };
