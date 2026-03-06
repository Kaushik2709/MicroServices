const express = require('express');
const { body, query } = require('express-validator');
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const createOrderValidation = [
  body('items').isArray({ min: 1 }).withMessage('Order must have at least one item'),
  body('items.*.productId').notEmpty().withMessage('Product ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
];

const updateStatusValidation = [
  body('status').isIn(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
    .withMessage('Invalid order status'),
];

const queryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be at least 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
    .withMessage('Invalid status filter'),
];

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', queryValidation, orderController.getUserOrders);
router.get('/:id', orderController.getOrderById);
router.post('/', createOrderValidation, orderController.createOrder);
router.put('/:id/status', updateStatusValidation, orderController.updateOrderStatus);
router.delete('/:id', orderController.cancelOrder);

module.exports = router;
