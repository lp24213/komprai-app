const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const { promisePool } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { generateUUID } = require('../utils/validators');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = './uploads/products';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (jpeg, jpg, png, webp)'));
    }
  }
});

// Get all products with filters
router.get('/', [
  require('express-validator').query('category').optional(),
  require('express-validator').query('vendor').optional(),
  require('express-validator').query('search').optional(),
  require('express-validator').query('min_price').optional().isFloat(),
  require('express-validator').query('max_price').optional().isFloat(),
  require('express-validator').query('page').optional().isInt({ min: 1 }),
  require('express-validator').query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const {
      category,
      vendor,
      search,
      min_price,
      max_price,
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT p.*, 
             v.store_name, 
             v.id as vendor_id,
             c.name as category_name,
             c.slug as category_slug
      FROM products p
      JOIN vendors v ON p.vendor_id = v.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = TRUE AND v.status = 'approved'
    `;
    const params = [];

    if (category) {
      query += ' AND (c.slug = ? OR c.id = ?)';
      params.push(category, category);
    }

    if (vendor) {
      query += ' AND p.vendor_id = ?';
      params.push(vendor);
    }

    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (min_price) {
      query += ' AND p.price >= ?';
      params.push(min_price);
    }

    if (max_price) {
      query += ' AND p.price <= ?';
      params.push(max_price);
    }

    query += ' ORDER BY p.is_featured DESC, p.created_at DESC';

    // Get total count
    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const [countResult] = await promisePool.query(countQuery, params);
    const total = countResult[0].total;

    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [products] = await promisePool.query(query, params);

    // Convert images JSON to array
    const formattedProducts = products.map(product => ({
      ...product,
      images: product.images ? (typeof product.images === 'string' ? JSON.parse(product.images) : product.images) : []
    }));

    res.json({
      success: true,
      data: {
        products: formattedProducts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products'
    });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await promisePool.query(
      `SELECT p.*, 
              v.store_name, 
              v.id as vendor_id,
              v.user_id as vendor_user_id,
              c.name as category_name,
              c.slug as category_slug
       FROM products p
       JOIN vendors v ON p.vendor_id = v.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? AND p.is_active = TRUE`,
      [id]
    );

    if (!products.length) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const product = products[0];
    product.images = product.images ? (typeof product.images === 'string' ? JSON.parse(product.images) : product.images) : [];

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product'
    });
  }
});

// Create product (vendor only)
router.post('/', authenticateToken, authorizeRoles('vendor'), upload.array('images', 10), [
  body('name').notEmpty().trim(),
  body('description').optional().trim(),
  body('price').isFloat({ min: 0 }),
  body('original_price').optional().isFloat({ min: 0 }),
  body('category_id').optional(),
  body('stock').optional().isInt({ min: 0 }),
  body('weight').optional().isFloat({ min: 0 }),
  body('dimensions').optional().trim(),
  body('sku').optional().trim(),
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

    // Get vendor ID from user
    const [vendors] = await promisePool.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.id]
    );

    if (!vendors.length) {
      return res.status(403).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    const vendorId = vendors[0].id;

    const {
      name,
      description,
      price,
      original_price,
      category_id,
      stock = 0,
      weight,
      dimensions,
      sku
    } = req.body;

    // Handle uploaded images
    const images = req.files ? req.files.map(file => `/uploads/products/${file.filename}`) : [];

    const productId = generateUUID();
    const productSku = sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    await promisePool.query(
      `INSERT INTO products 
       (id, vendor_id, category_id, sku, name, description, price, original_price, stock, weight, dimensions, images, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        productId,
        vendorId,
        category_id || null,
        productSku,
        name,
        description || null,
        price,
        original_price || null,
        stock,
        weight || null,
        dimensions || null,
        JSON.stringify(images),
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { productId }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update product (vendor only)
router.put('/:id', authenticateToken, authorizeRoles('vendor'), upload.array('images', 10), [
  body('name').optional().trim(),
  body('description').optional().trim(),
  body('price').optional().isFloat({ min: 0 }),
  body('original_price').optional().isFloat({ min: 0 }),
  body('category_id').optional(),
  body('stock').optional().isInt({ min: 0 }),
  body('weight').optional().isFloat({ min: 0 }),
  body('dimensions').optional().trim(),
  body('is_active').optional().isBoolean(),
  body('is_featured').optional().isBoolean(),
], async (req, res) => {
  try {
    const { id } = req.params;
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Verify product belongs to vendor
    const [vendors] = await promisePool.query(
      'SELECT v.id FROM vendors v JOIN products p ON v.id = p.vendor_id WHERE v.user_id = ? AND p.id = ?',
      [req.user.id, id]
    );

    if (!vendors.length) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unauthorized'
      });
    }

    const updateData = req.body;
    const fields = [];
    const values = [];

    // Handle new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/products/${file.filename}`);
      
      // Get existing images
      const [products] = await promisePool.query('SELECT images FROM products WHERE id = ?', [id]);
      let existingImages = [];
      
      if (products.length && products[0].images) {
        existingImages = typeof products[0].images === 'string' 
          ? JSON.parse(products[0].images) 
          : products[0].images;
      }
      
      const allImages = [...existingImages, ...newImages];
      updateData.images = JSON.stringify(allImages);
    }

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined && key !== 'images') {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (updateData.images !== undefined) {
      fields.push('images = ?');
      values.push(updateData.images);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    values.push(id);

    await promisePool.query(
      `UPDATE products SET ${fields.join(', ')}, updated_at = NOW() WHERE id = ?`,
      values
    );

    res.json({
      success: true,
      message: 'Product updated successfully'
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating product'
    });
  }
});

// Delete product (vendor only)
router.delete('/:id', authenticateToken, authorizeRoles('vendor'), async (req, res) => {
  try {
    const { id } = req.params;

    // Verify product belongs to vendor
    const [vendors] = await promisePool.query(
      'SELECT v.id FROM vendors v JOIN products p ON v.id = p.vendor_id WHERE v.user_id = ? AND p.id = ?',
      [req.user.id, id]
    );

    if (!vendors.length) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unauthorized'
      });
    }

    // Soft delete (set is_active to false)
    await promisePool.query(
      'UPDATE products SET is_active = FALSE, updated_at = NOW() WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product'
    });
  }
});

// Get vendor products
router.get('/vendor/my-products', authenticateToken, authorizeRoles('vendor'), async (req, res) => {
  try {
    const [vendors] = await promisePool.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.id]
    );

    if (!vendors.length) {
      return res.status(403).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    const vendorId = vendors[0].id;

    const [products] = await promisePool.query(
      `SELECT p.*, c.name as category_name 
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.vendor_id = ?
       ORDER BY p.created_at DESC`,
      [vendorId]
    );

    // Format images
    const formattedProducts = products.map(product => ({
      ...product,
      images: product.images ? (typeof product.images === 'string' ? JSON.parse(product.images) : product.images) : []
    }));

    res.json({
      success: true,
      data: { products: formattedProducts }
    });
  } catch (error) {
    console.error('Get vendor products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products'
    });
  }
});

module.exports = router;
