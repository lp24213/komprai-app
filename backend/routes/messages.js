const express = require('express');
const { body, validationResult } = require('express-validator');
const { promisePool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { generateUUID } = require('../utils/validators');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get conversations
router.get('/conversations', async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'customer') {
      query = `
        SELECT c.*, 
               u.name as vendor_name, 
               v.store_name,
               v.id as vendor_id
        FROM conversations c
        JOIN vendors v ON c.vendor_id = v.id
        JOIN users u ON v.user_id = u.id
        WHERE c.customer_id = ?
        ORDER BY c.updated_at DESC
      `;
      params = [req.user.id];
    } else if (req.user.role === 'vendor') {
      query = `
        SELECT c.*, 
               u.name as customer_name,
               v.store_name,
               v.id as vendor_id
        FROM conversations c
        JOIN users u ON c.customer_id = u.id
        JOIN vendors v ON c.vendor_id = v.id
        WHERE v.user_id = ?
        ORDER BY c.updated_at DESC
      `;
      params = [req.user.id];
    } else {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    const [conversations] = await promisePool.query(query, params);

    res.json({
      success: true,
      data: { conversations }
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching conversations'
    });
  }
});

// Get conversation by ID
router.get('/conversations/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verify user has access to this conversation
    let query;
    let params;

    if (req.user.role === 'customer') {
      query = `
        SELECT c.* FROM conversations c
        WHERE c.id = ? AND c.customer_id = ?
      `;
      params = [id, req.user.id];
    } else if (req.user.role === 'vendor') {
      query = `
        SELECT c.* FROM conversations c
        JOIN vendors v ON c.vendor_id = v.id
        WHERE c.id = ? AND v.user_id = ?
      `;
      params = [id, req.user.id];
    } else {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    const [conversations] = await promisePool.query(query, params);

    if (!conversations.length) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    // Get messages
    const [messages] = await promisePool.query(
      `SELECT m.*, u.name as sender_name, u.role as sender_role
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC`,
      [id]
    );

    res.json({
      success: true,
      data: {
        conversation: conversations[0],
        messages
      }
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching conversation'
    });
  }
});

// Create or get conversation
router.post('/conversations', [
  body('vendor_id').notEmpty(),
  body('order_id').optional()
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
        message: 'Only customers can create conversations'
      });
    }

    const { vendor_id, order_id } = req.body;

    // Check if conversation already exists
    let query = `
      SELECT id FROM conversations 
      WHERE customer_id = ? AND vendor_id = ?
    `;
    let params = [req.user.id, vendor_id];

    if (order_id) {
      query += ' AND order_id = ?';
      params.push(order_id);
    } else {
      query += ' AND order_id IS NULL';
    }

    const [existing] = await promisePool.query(query, params);

    if (existing.length > 0) {
      return res.json({
        success: true,
        data: { conversationId: existing[0].id }
      });
    }

    // Create new conversation
    const conversationId = generateUUID();

    await promisePool.query(
      `INSERT INTO conversations (id, customer_id, vendor_id, order_id) 
       VALUES (?, ?, ?, ?)`,
      [conversationId, req.user.id, vendor_id, order_id || null]
    );

    res.status(201).json({
      success: true,
      message: 'Conversation created',
      data: { conversationId }
    });
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating conversation'
    });
  }
});

// Send message (handled via Socket.IO, but this endpoint for historical messages)
router.post('/messages', [
  body('conversation_id').notEmpty(),
  body('receiver_id').notEmpty(),
  body('message').notEmpty().trim()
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

    const { conversation_id, receiver_id, message } = req.body;

    // Verify conversation access
    const [conversations] = await promisePool.query(
      `SELECT * FROM conversations 
       WHERE id = ? AND ((customer_id = ?) OR (vendor_id IN (SELECT id FROM vendors WHERE user_id = ?)))`,
      [conversation_id, req.user.id, req.user.id]
    );

    if (!conversations.length) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    const messageId = generateUUID();

    await promisePool.query(
      `INSERT INTO messages (id, conversation_id, sender_id, receiver_id, message) 
       VALUES (?, ?, ?, ?, ?)`,
      [messageId, conversation_id, req.user.id, receiver_id, message]
    );

    // Update conversation
    await promisePool.query(
      `UPDATE conversations 
       SET last_message = ?, 
           last_message_at = NOW(),
           ${req.user.id === conversations[0].customer_id ? 'vendor_unread_count' : 'customer_unread_count'} = ${req.user.id === conversations[0].customer_id ? 'vendor_unread_count' : 'customer_unread_count'} + 1
       WHERE id = ?`,
      [message.substring(0, 100), conversation_id]
    );

    res.status(201).json({
      success: true,
      message: 'Message sent',
      data: { messageId }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending message'
    });
  }
});

// Mark messages as read
router.put('/conversations/:id/read', async (req, res) => {
  try {
    const { id } = req.params;

    // Verify access
    const [conversations] = await promisePool.query(
      `SELECT * FROM conversations 
       WHERE id = ? AND ((customer_id = ?) OR (vendor_id IN (SELECT id FROM vendors WHERE user_id = ?)))`,
      [id, req.user.id, req.user.id]
    );

    if (!conversations.length) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    const conversation = conversations[0];

    // Mark messages as read
    await promisePool.query(
      `UPDATE messages 
       SET is_read = TRUE, read_at = NOW() 
       WHERE conversation_id = ? AND receiver_id = ? AND is_read = FALSE`,
      [id, req.user.id]
    );

    // Update unread count
    if (req.user.id === conversation.customer_id) {
      await promisePool.query(
        'UPDATE conversations SET customer_unread_count = 0 WHERE id = ?',
        [id]
      );
    } else {
      await promisePool.query(
        'UPDATE conversations SET vendor_unread_count = 0 WHERE id = ?',
        [id]
      );
    }

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking messages as read'
    });
  }
});

module.exports = router;

