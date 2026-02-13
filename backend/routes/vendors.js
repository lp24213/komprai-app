const express = require('express');
const { query } = require('express-validator');
const { promisePool } = require('../config/database');

const router = express.Router();

// Get all vendors
router.get('/', [
  query('category').optional(),
  query('search').optional(),
  query('status').optional(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const {
      category,
      search,
      status = 'approved',
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT v.*, 
             u.name as owner_name,
             u.email as owner_email,
             u.phone as owner_phone,
             c.name as category_name
      FROM vendors v
      JOIN users u ON v.user_id = u.id
      LEFT JOIN categories c ON v.category_id = c.id
      WHERE v.status = ?
    `;
    const params = [status];

    if (search) {
      query += ' AND (v.store_name LIKE ? OR v.description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (category) {
      query += ' AND (c.slug = ? OR c.id = ?)';
      params.push(category, category);
    }

    query += ' ORDER BY v.created_at DESC';

    // Get total count
    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const [countResult] = await promisePool.query(countQuery, params);
    const total = countResult[0].total;

    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [vendors] = await promisePool.query(query, params);

    res.json({
      success: true,
      data: {
        vendors,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vendors'
    });
  }
});

// Get vendor by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [vendors] = await promisePool.query(
      `SELECT v.*, 
              u.name as owner_name,
              u.email as owner_email,
              u.phone as owner_phone,
              c.name as category_name,
              c.slug as category_slug
       FROM vendors v
       JOIN users u ON v.user_id = u.id
       LEFT JOIN categories c ON v.category_id = c.id
       WHERE v.id = ?`,
      [id]
    );

    if (!vendors.length) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    // Get vendor products count
    const [productCount] = await promisePool.query(
      'SELECT COUNT(*) as count FROM products WHERE vendor_id = ? AND is_active = TRUE',
      [id]
    );

    res.json({
      success: true,
      data: {
        vendor: {
          ...vendors[0],
          productCount: productCount[0].count
        }
      }
    });
  } catch (error) {
    console.error('Get vendor error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vendor'
    });
  }
});

module.exports = router;

