const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { authenticate } = require('./middleware/auth');

const router = express.Router();

// Service URLs
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:3001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:3003';

// Proxy options
const proxyOptions = {
  changeOrigin: true,
  pathRewrite: (path, req) => {
    // Remove /api prefix as services don't expect it
    return path.replace(/^\/api/, '');
  },
  onError: (err, req, res) => {
    console.error('Proxy Error:', err);
    res.status(503).json({
      error: 'Service Unavailable',
      message: 'The requested service is currently unavailable'
    });
  },
  onProxyReq: (proxyReq, req, res) => {
    // Forward user information if authenticated
    if (req.user) {
      proxyReq.setHeader('X-User-Id', req.user.id);
      proxyReq.setHeader('X-User-Email', req.user.email);
    }
  }
};

// User Service Routes
router.use('/users/login', createProxyMiddleware({
  target: USER_SERVICE_URL,
  ...proxyOptions
}));

router.use('/users/register', createProxyMiddleware({
  target: USER_SERVICE_URL,
  ...proxyOptions
}));

router.use('/users', authenticate, createProxyMiddleware({
  target: USER_SERVICE_URL,
  ...proxyOptions
}));

// Product Service Routes
router.use('/products', createProxyMiddleware({
  target: PRODUCT_SERVICE_URL,
  ...proxyOptions,
  onProxyReq: (proxyReq, req, res) => {
    // Add authentication for POST, PUT, DELETE
    if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
      if (req.user) {
        proxyReq.setHeader('X-User-Id', req.user.id);
        proxyReq.setHeader('X-User-Email', req.user.email);
      }
    }
  }
}));

// Order Service Routes (all require authentication)
router.use('/orders', authenticate, createProxyMiddleware({
  target: ORDER_SERVICE_URL,
  ...proxyOptions
}));

// Gateway info endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'API Gateway',
    version: '1.0.0',
    availableServices: ['users', 'products', 'orders']
  });
});

module.exports = router;
