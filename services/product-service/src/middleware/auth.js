// Optional authentication - doesn't block requests but adds user info if token is valid
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers['x-user-id'];

    // Check for user ID from API Gateway
    if (req.headers['x-user-id']) {
      req.user = {
        id: req.headers['x-user-id'],
        email: req.headers['x-user-email']
      };
    }

    next();
  } catch (error) {
    // Even if auth fails, continue without user info
    next();
  }
};

module.exports = { optionalAuth };
