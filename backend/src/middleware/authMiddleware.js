const logger = require('../utils/logger.js');
const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);

  if (!match) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  let decoded;
  try {
    decoded = jwt.verify(match[1], process.env.JWT_SECRET);
  } catch (error) {
    logger.warn('JWT authentication failed', { name: error.name });
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }

  if (!decoded || typeof decoded !== 'object' || !decoded.id) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }

  req.user = { id: String(decoded.id) };
  return next();
};

module.exports = { protect };
