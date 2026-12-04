const jwt = require('jsonwebtoken');

const extractToken = (req) => {
  const authToken = req.header('auth-token');
  if (authToken) return authToken;

  const authHeader = req.header('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const fetchUser = (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res
      .status(401)
      .json({ success: false, errors: 'Please authenticate using a valid token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    return next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, errors: 'Please authenticate using a valid token' });
  }
};

const optionalAuth = (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
  } catch (error) {
    // Ignore invalid optional tokens; treat request as unauthenticated
  }
  return next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res
      .status(403)
      .json({ success: false, errors: 'Admin access required' });
  }
  return next();
};

module.exports = { fetchUser, optionalAuth, requireAdmin, extractToken };
