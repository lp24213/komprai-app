const jwt = require('jsonwebtoken');
const { promisePool } = require('../config/database');
const { generateUUID } = require('../utils/validators');

const chatHandler = (io) => {
  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database
      const [users] = await promisePool.query(
        'SELECT id, email, name, role, is_active FROM users WHERE id = ?',
        [decoded.userId]
      );

      if (!users.length || !users[0].is_active) {
        return next(new Error('Invalid or inactive user'));
      }

      socket.userId = users[0].id;
      socket.userRole = users[0].role;
      socket.userName = users[0].name;
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId} (${socket.userName})`);

    // Join user's personal room
    socket.join(`user_${socket.userId}`);

    // Join conversations
    socket.on('join_conversation', async (conversationId) => {
      try {
        // Verify user has access to this conversation
        let query;
        let params;

        if (socket.userRole === 'customer') {
          query = 'SELECT id FROM conversations WHERE id = ? AND customer_id = ?';
          params = [conversationId, socket.userId];
        } else if (socket.userRole === 'vendor') {
          query = `
            SELECT c.id FROM conversations c
            JOIN vendors v ON c.vendor_id = v.id
            WHERE c.id = ? AND v.user_id = ?
          `;
          params = [conversationId, socket.userId];
        } else {
          socket.emit('error', { message: 'Unauthorized' });
          return;
        }

        const [conversations] = await promisePool.query(query, params);

        if (conversations.length > 0) {
          socket.join(`conversation_${conversationId}`);
          socket.emit('joined_conversation', { conversationId });
        } else {
          socket.emit('error', { message: 'Conversation not found' });
        }
      } catch (error) {
        console.error('Join conversation error:', error);
        socket.emit('error', { message: 'Error joining conversation' });
      }
    });

    // Send message
    socket.on('send_message', async (data) => {
      try {
        const { conversationId, receiverId, message } = data;

        if (!conversationId || !receiverId || !message) {
          socket.emit('error', { message: 'Invalid message data' });
          return;
        }

        // Verify conversation access
        const [conversations] = await promisePool.query(
          `SELECT * FROM conversations 
           WHERE id = ? AND ((customer_id = ?) OR (vendor_id IN (SELECT id FROM vendors WHERE user_id = ?)))`,
          [conversationId, socket.userId, socket.userId]
        );

        if (!conversations.length) {
          socket.emit('error', { message: 'Conversation not found' });
          return;
        }

        const conversation = conversations[0];

        // Save message to database
        const messageId = generateUUID();

        await promisePool.query(
          `INSERT INTO messages (id, conversation_id, sender_id, receiver_id, message) 
           VALUES (?, ?, ?, ?, ?)`,
          [messageId, conversationId, socket.userId, receiverId, message]
        );

        // Update conversation
        const updateField = socket.userId === conversation.customer_id 
          ? 'vendor_unread_count' 
          : 'customer_unread_count';

        await promisePool.query(
          `UPDATE conversations 
           SET last_message = ?, 
               last_message_at = NOW(),
               ${updateField} = ${updateField} + 1
           WHERE id = ?`,
          [message.substring(0, 100), conversationId]
        );

        // Get full message data
        const [messages] = await promisePool.query(
          `SELECT m.*, u.name as sender_name, u.role as sender_role
           FROM messages m
           JOIN users u ON m.sender_id = u.id
           WHERE m.id = ?`,
          [messageId]
        );

        const messageData = {
          ...messages[0],
          sender_name: socket.userName,
          sender_role: socket.userRole
        };

        // Emit to conversation room and receiver's personal room
        io.to(`conversation_${conversationId}`).emit('new_message', messageData);
        io.to(`user_${receiverId}`).emit('notification', {
          type: 'new_message',
          conversationId,
          message: messageData
        });
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Error sending message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const { conversationId, isTyping } = data;
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        userId: socket.userId,
        userName: socket.userName,
        isTyping
      });
    });

    // Mark as read
    socket.on('mark_read', async (data) => {
      try {
        const { conversationId } = data;

        // Mark messages as read
        await promisePool.query(
          `UPDATE messages 
           SET is_read = TRUE, read_at = NOW() 
           WHERE conversation_id = ? AND receiver_id = ? AND is_read = FALSE`,
          [conversationId, socket.userId]
        );

        // Update unread count
        const [conversations] = await promisePool.query(
          'SELECT * FROM conversations WHERE id = ?',
          [conversationId]
        );

        if (conversations.length) {
          const conversation = conversations[0];
          if (socket.userId === conversation.customer_id) {
            await promisePool.query(
              'UPDATE conversations SET customer_unread_count = 0 WHERE id = ?',
              [conversationId]
            );
          } else {
            await promisePool.query(
              'UPDATE conversations SET vendor_unread_count = 0 WHERE id = ?',
              [conversationId]
            );
          }
        }
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
    });
  });
};

module.exports = chatHandler;

