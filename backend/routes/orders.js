const express = require('express');
const { body, validationResult } = require('express-validator');
const { promisePool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { generateUUID } = require('../utils/validators');

const router = express.Router();

// Create order
router.post('/', authenticateToken, [
  body('vendor_id').notEmpty(),
  body('items').isArray({ min: 1 }),
  body('delivery_address_id').notEmpty(),
  body('payment_method').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Only customers can create orders'
      });
    }

    const { vendor_id, items, delivery_address_id, payment_method, notes } = req.body;

    // Verify vendor exists
    const [vendors] = await promisePool.query(
      'SELECT * FROM vendors WHERE id = ? AND status = "approved"',
      [vendor_id]
    );

    if (!vendors.length) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found or not approved'
      });
    }

    const vendor = vendors[0];

    // Verify address belongs to user
    const [addresses] = await promisePool.query(
      'SELECT * FROM addresses WHERE id = ? AND user_id = ?',
      [delivery_address_id, req.user.id]
    );

    if (!addresses.length) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Get products and calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const [products] = await promisePool.query(
        'SELECT * FROM products WHERE id = ? AND vendor_id = ? AND is_active = TRUE',
        [item.product_id, vendor_id]
      );

      if (!products.length) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.product_id} not found`
        });
      }

      const product = products[0];

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ${product.name}`
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity: item.quantity,
        unit_price: product.price,
        total_price: itemTotal
      });
    }

    // Calculate shipping (simple fixed fee for now)
    const shippingFee = vendor.monthly_fee ? 0 : 12.90; // Free shipping for premium plans
    const taxFee = subtotal * 0.1; // 10% tax
    const commissionAmount = subtotal * (vendor.commission_rate / 100);
    const total = subtotal + shippingFee + taxFee;

    // Generate order number
    const orderNumber = `KMP${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const orderId = generateUUID();

    // Create order
    await promisePool.query(
      `INSERT INTO orders 
       (id, customer_id, vendor_id, order_number, subtotal, shipping_fee, tax_fee, commission_amount, total, payment_method, delivery_address_id, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        req.user.id,
        vendor_id,
        orderNumber,
        subtotal,
        shippingFee,
        taxFee,
        commissionAmount,
        total,
        payment_method,
        delivery_address_id,
        notes || null
      ]
    );

    // Create order items and update stock
    for (const item of orderItems) {
      const itemId = generateUUID();
      await promisePool.query(
        `INSERT INTO order_items (id, order_id, product_id, product_name, quantity, unit_price, total_price) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [itemId, orderId, item.product_id, item.product_name, item.quantity, item.unit_price, item.total_price]
      );

      // Update stock
      await promisePool.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    // Clear cart
    await promisePool.query(
      'DELETE FROM cart WHERE user_id = ? AND vendor_id = ?',
      [req.user.id, vendor_id]
    );

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        orderId,
        orderNumber,
        total
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

