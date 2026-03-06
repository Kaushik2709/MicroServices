const { validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

const prisma = new PrismaClient();

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:3001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

// Get all orders for a user
const getUserOrders = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    // Build filter
    const where = { userId };
    if (status) {
      where.status = status;
    }

    // Get orders and total count
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { items: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.order.count({ where })
    ]);

    res.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get order by ID
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await prisma.order.findFirst({
      where: { id, userId },
      include: { items: true }
    });

    if (!order) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Order not found'
      });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// Create new order
const createOrder = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const { items } = req.body;

    // Validate user exists
    try {
      await axios.get(`${USER_SERVICE_URL}/users/${userId}`, {
        headers: { 'X-User-Id': userId }
      });
    } catch (error) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'User not found'
      });
    }

    // Fetch product details and validate stock
    const productIds = items.map(item => item.productId);
    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      try {
        const response = await axios.get(`${PRODUCT_SERVICE_URL}/products/${item.productId}`);
        const product = response.data.product;

        if (!product.isActive) {
          return res.status(400).json({
            error: 'Bad Request',
            message: `Product ${product.name} is not available`
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            error: 'Bad Request',
            message: `Insufficient stock for product ${product.name}`
          });
        }

        const itemTotal = parseFloat(product.price) * item.quantity;
        totalAmount += itemTotal;

        orderItems.push({
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          price: product.price
        });

        // Update product stock
        await axios.patch(
          `${PRODUCT_SERVICE_URL}/products/${product.id}/stock`,
          { quantity: -item.quantity }
        );
      } catch (error) {
        if (error.response && error.response.status === 404) {
          return res.status(404).json({
            error: 'Not Found',
            message: `Product with ID ${item.productId} not found`
          });
        }
        throw error;
      }
    }

    // Create order with items
    const order = await prisma.order.create({
      data: {
        userId,
        totalAmount,
        items: {
          create: orderItems
        }
      },
      include: { items: true }
    });

    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    next(error);
  }
};

// Update order status
const updateOrderStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const userId = req.user.id;
    const { status } = req.body;

    // Verify order belongs to user
    const existingOrder = await prisma.order.findFirst({
      where: { id, userId }
    });

    if (!existingOrder) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Order not found'
      });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: true }
    });

    res.json({
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    next(error);
  }
};

// Cancel order
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify order belongs to user
    const existingOrder = await prisma.order.findFirst({
      where: { id, userId },
      include: { items: true }
    });

    if (!existingOrder) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Order not found'
      });
    }

    if (existingOrder.status === 'CANCELLED') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Order is already cancelled'
      });
    }

    if (['SHIPPED', 'DELIVERED'].includes(existingOrder.status)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Cannot cancel order that has been shipped or delivered'
      });
    }

    // Restore product stock
    for (const item of existingOrder.items) {
      try {
        await axios.patch(
          `${PRODUCT_SERVICE_URL}/products/${item.productId}/stock`,
          { quantity: item.quantity }
        );
      } catch (error) {
        console.error(`Failed to restore stock for product ${item.productId}:`, error.message);
      }
    }

    // Update order status to cancelled
    const order = await prisma.order.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { items: true }
    });

    res.json({
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder
};
