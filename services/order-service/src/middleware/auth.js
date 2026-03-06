const authenticate = (req, res, next) => {
  try {
    // Check for user ID from API Gateway headers
    const userId = req.headers['x-user-id'];
    const userEmail = req.headers['x-user-email'];

    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    req.user = {
      id: userId,
      email: userEmail
    };

    next();
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication failed'
    });
  }
};

module.exports = { authenticate };
