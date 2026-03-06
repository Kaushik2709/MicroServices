const express = require('express');
const { body, query } = require('express-validator');
const productController = require('../controllers/product.controller');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const createProductValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').optional().trim(),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('imageUrl').optional().isURL().withMessage('Image URL must be valid'),
];

const updateProductValidation = [
  body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty'),
  body('description').optional().trim(),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('imageUrl').optional().isURL().withMessage('Image URL must be valid'),
];

const queryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be at least 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('category').optional().trim(),
  query('search').optional().trim(),
];

// Routes
router.get('/', queryValidation, productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', optionalAuth, createProductValidation, productController.createProduct);
router.put('/:id', optionalAuth, updateProductValidation, productController.updateProduct);
router.delete('/:id', optionalAuth, productController.deleteProduct);
router.patch('/:id/stock', optionalAuth, productController.updateStock);

module.exports = router;
