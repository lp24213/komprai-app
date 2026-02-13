const express = require('express');
const { body, validationResult } = require('express-validator');
const { promisePool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateCEP, formatCEP, generateUUID } = require('../utils/validators');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Add address
router.post('/addresses', [
  body('label').optional().trim(),
  body('street').notEmpty().trim(),
  body('number').notEmpty().trim(),
  body('complement').optional().trim(),
  body('neighborhood').notEmpty().trim(),
  body('city').notEmpty().trim(),
  body('state').isLength({ min: 2, max: 2 }).toUpperCase(),
  body('zip_code').notEmpty(),
  body('is_default').optional().isBoolean()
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

    const {
      label,
      street,
      number,
      complement,
      neighborhood,
      city,
      state,
      zip_code,
      latitude,
      longitude,
      is_default
    } = req.body;

    // Verify CEP
    const cepResult = await validateCEP(zip_code);
    if (!cepResult.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid CEP'
      });
    }

    const addressId = generateUUID();

    // If this is set as default, unset others
    if (is_default) {
      await promisePool.query(
        'UPDATE addresses SET is_default = FALSE WHERE user_id = ?',
        [req.user.id]
      );
    }

    // If no default exists, set this as default
    const [existingAddresses] = await promisePool.query(
      'SELECT id FROM addresses WHERE user_id = ? AND is_default = TRUE',
      [req.user.id]
    );

    const shouldBeDefault = is_default || existingAddresses.length === 0;

    await promisePool.query(
      `INSERT INTO addresses 
       (id, user_id, label, street, number, complement, neighborhood, city, state, zip_code, latitude, longitude, is_default) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        addressId,
        req.user.id,
        label || null,
        street,
        number,
        complement || null,
        neighborhood,
        city,
        state.toUpperCase(),
        formatCEP(zip_code),
        latitude || null,
        longitude || null,
        shouldBeDefault
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: { addressId }
    });
  } catch (error) {
    console.error('Add address error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding address'
    });
  }
});

// Get user addresses
router.get('/addresses', async (req, res) => {
  try {
    const [addresses] = await promisePool.query(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );

    res.json({
      success: true,
      data: { addresses }
    });
  } catch (error) {
    console.error('Get addresses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching addresses'
    });
  }
});

// Update address
router.put('/addresses/:id', [
  body('label').optional().trim(),
  body('street').optional().trim(),
  body('number').optional().trim(),
  body('complement').optional().trim(),
  body('neighborhood').optional().trim(),
  body('city').optional().trim(),
  body('state').optional().isLength({ min: 2, max: 2 }),
  body('zip_code').optional(),
  body('is_default').optional().isBoolean()
], async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if address belongs to user
    const [addresses] = await promisePool.query(
      'SELECT id FROM addresses WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (!addresses.length) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Verify CEP if provided
    if (updateData.zip_code) {
      const cepResult = await validateCEP(updateData.zip_code);
      if (!cepResult.valid) {
        return res.status(400).json({
          success: false,
          message: 'Invalid CEP'
        });
      }
      updateData.zip_code = formatCEP(updateData.zip_code);
    }

    // If setting as default, unset others
    if (updateData.is_default) {
      await promisePool.query(
        'UPDATE addresses SET is_default = FALSE WHERE user_id = ?',
        [req.user.id]
      );
    }

    // Build update query
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    values.push(id, req.user.id);

    await promisePool.query(
      `UPDATE addresses SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
      values
    );

    res.json({
      success: true,
      message: 'Address updated successfully'
    });
  } catch (error) {
    console.error('Update address error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating address'
    });
  }
});

// Delete address
router.delete('/addresses/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await promisePool.query(
      'DELETE FROM addresses WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.json({
      success: true,
      message: 'Address deleted successfully'
    });
  } catch (error) {
    console.error('Delete address error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting address'
    });
  }
});

// Get user orders
router.get('/orders', async (req, res) => {
  try {
    const [orders] = await promisePool.query(
      `SELECT o.*, v.store_name, v.id as vendor_user_id 
       FROM orders o 
       JOIN vendors v ON o.vendor_id = v.id 
       WHERE o.customer_id = ? 
       ORDER BY o.created_at DESC 
       LIMIT 50`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders'
    });
  }
});

// Get user order by ID
router.get('/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [orders] = await promisePool.query(
      `SELECT o.*, v.store_name, v.id as vendor_id, v.user_id as vendor_user_id 
       FROM orders o 
       JOIN vendors v ON o.vendor_id = v.id 
       WHERE o.id = ? AND o.customer_id = ?`,
      [id, req.user.id]
    );

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const [items] = await promisePool.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [id]
    );

    const [address] = await promisePool.query(
      'SELECT * FROM addresses WHERE id = ?',
      [orders[0].delivery_address_id]
    );

    res.json({
      success: true,
      data: {
        order: orders[0],
        items,
        address: address[0] || null
      }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order'
    });
  }
});

module.exports = router;

