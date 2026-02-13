const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { body, validationResult, query } = require('express-validator');
const { promisePool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateCPF, validateCNPJ, validatePhone, validateEmail, formatCPF, formatCNPJ, formatPhone, generateUUID } = require('../utils/validators');
const nodemailer = require('nodemailer');

const router = express.Router();

// Email transporter (mock - in production use real SMTP)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'noreply@komprai.com',
    pass: process.env.SMTP_PASS || 'password',
  },
});

// OTP storage (in production, use Redis)
const otpStore = new Map();

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send email OTP
const sendEmailOTP = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER || 'noreply@komprai.com',
      to: email,
      subject: 'Código de Verificação KOMPRAI',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #FFC300;">KOMPRAI</h1>
          <h2>Código de Verificação</h2>
          <p>Seu código de verificação é:</p>
          <div style="background: #0A0A0A; color: #FFC300; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; border-radius: 8px; margin: 20px 0;">
            ${otp}
          </div>
          <p>Este código expira em 10 minutos.</p>
          <p>Se você não solicitou este código, ignore este email.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// Send SMS OTP (mock - in production use Twilio or similar)
const sendSMSOTP = async (phone, otp) => {
  console.log(`Sending SMS to ${phone}: Your OTP is ${otp}`);
  return true;
};

// Check username availability
router.get('/check-username', [
  query('username').notEmpty().trim().isLength({ min: 3, max: 50 }),
], async (req, res) => {
  try {
    const { username } = req.query;
    
    const [users] = await promisePool.query(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    res.json({
      success: true,
      available: users.length === 0
    });
  } catch (error) {
    console.error('Check username error:', error);
    res.status(500).json({
      success: false,
      available: false
    });
  }
});

// Check email availability
router.get('/check-email', [
  query('email').isEmail().normalizeEmail(),
], async (req, res) => {
  try {
    const { email } = req.query;
    
    const [users] = await promisePool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    res.json({
      success: true,
      available: users.length === 0
    });
  } catch (error) {
    console.error('Check email error:', error);
    res.status(500).json({
      success: false,
      available: false
    });
  }
});

// Check CPF availability
router.get('/check-cpf', [
  query('cpf').notEmpty().matches(/^\d{11}$/),
], async (req, res) => {
  try {
    const { cpf } = req.query;
    const formattedCPF = formatCPF(cpf);
    
    if (!validateCPF(formattedCPF)) {
      return res.json({
        success: true,
        available: false,
        invalid: true
      });
    }

    const [users] = await promisePool.query(
      'SELECT id FROM users WHERE cpf = ?',
      [formattedCPF]
    );

    res.json({
      success: true,
      available: users.length === 0
    });
  } catch (error) {
    console.error('Check CPF error:', error);
    res.status(500).json({
      success: false,
      available: false
    });
  }
});

// Check CNPJ availability
router.get('/check-cnpj', [
  query('cnpj').notEmpty().matches(/^\d{14}$/),
], async (req, res) => {
  try {
    const { cnpj } = req.query;
    const formattedCNPJ = formatCNPJ(cnpj);
    
    if (!validateCNPJ(formattedCNPJ)) {
      return res.json({
        success: true,
        available: false,
        invalid: true
      });
    }

    // Check in users table (if CNPJ stored there) and vendors table
    const [users] = await promisePool.query(
      'SELECT id FROM vendors WHERE cnpj = ?',
      [formattedCNPJ]
    );

    res.json({
      success: true,
      available: users.length === 0
    });
  } catch (error) {
    console.error('Check CNPJ error:', error);
    res.status(500).json({
      success: false,
      available: false
    });
  }
});

// Register Customer
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('phone').notEmpty(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty().trim(),
  body('username').optional().trim(),
  body('cpf').optional(),
  body('cnpj').optional(),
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

    const { email, phone, password, name, username, cpf, cnpj } = req.body;

    // Validate email
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Validate phone
    if (!validatePhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone format. Use Brazilian format (DDD + number)'
      });
    }

    // Validate CPF if provided
    if (cpf && !validateCPF(cpf)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid CPF'
      });
    }

    // Validate CNPJ if provided
    if (cnpj && !validateCNPJ(cnpj)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid CNPJ'
      });
    }

    // Check if user exists (all fields)
    const checkFields = ['email = ?', 'phone = ?'];
    const checkValues = [email, formatPhone(phone)];

    if (cpf) {
      checkFields.push('cpf = ?');
      checkValues.push(formatCPF(cpf));
    }

    if (username) {
      checkFields.push('username = ?');
      checkValues.push(username);
    }

    const [existingUsers] = await promisePool.query(
      `SELECT id FROM users WHERE ${checkFields.join(' OR ')}`,
      checkValues
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'User with this email, phone, CPF or username already exists'
      });
    }

    // Check CNPJ in vendors table if provided
    if (cnpj) {
      const [existingVendors] = await promisePool.query(
        'SELECT id FROM vendors WHERE cnpj = ?',
        [formatCNPJ(cnpj)]
      );

      if (existingVendors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'CNPJ already registered'
        });
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = generateUUID();

    // Insert user
    await promisePool.query(
      `INSERT INTO users (id, email, phone, password_hash, name, username, cpf, cnpj, role) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'customer')`,
      [userId, email, formatPhone(phone), passwordHash, name, username || null, cpf ? formatCPF(cpf) : null, cnpj ? formatCNPJ(cnpj) : null]
    );

    // If CNPJ provided, user might want to be vendor - store for later or create vendor request
    if (cnpj) {
      // Store CNPJ for future vendor registration
      // In production, you might want to create a pending vendor entry here
    }

    // Generate OTPs for verification
    const emailOTP = generateOTP();
    const phoneOTP = generateOTP();

    otpStore.set(`email:${userId}`, { otp: emailOTP, expires: Date.now() + 10 * 60 * 1000 });
    otpStore.set(`phone:${userId}`, { otp: phoneOTP, expires: Date.now() + 10 * 60 * 1000 });

    // Send OTPs
    await sendEmailOTP(email, emailOTP);
    await sendSMSOTP(phone, phoneOTP);

    // Generate tokens
    const accessToken = jwt.sign(
      { userId, email, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const refreshToken = jwt.sign(
      { userId },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please verify your email and phone.',
      data: {
        user: {
          id: userId,
          email,
          phone: formatPhone(phone),
          name,
          username: username || null,
          role: 'customer',
          email_verified: false,
          phone_verified: false,
        },
        tokens: {
          accessToken,
          refreshToken
        },
        requires_verification: true
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Continue with existing routes (verify-email, verify-phone, etc.)
// ... (keeping all existing routes from previous code)

// Verify Email
router.post('/verify-email', authenticateToken, [
  body('otp').notEmpty().isLength({ min: 6, max: 6 }),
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

    const { otp } = req.body;
    const stored = otpStore.get(`email:${req.user.id}`);

    if (!stored || stored.expires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    if (stored.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    await promisePool.query(
      'UPDATE users SET email_verified = TRUE WHERE id = ?',
      [req.user.id]
    );

    otpStore.delete(`email:${req.user.id}`);

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying email'
    });
  }
});

// Verify Phone
router.post('/verify-phone', authenticateToken, [
  body('otp').notEmpty().isLength({ min: 6, max: 6 }),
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

    const { otp } = req.body;
    const stored = otpStore.get(`phone:${req.user.id}`);

    if (!stored || stored.expires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    if (stored.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    await promisePool.query(
      'UPDATE users SET phone_verified = TRUE WHERE id = ?',
      [req.user.id]
    );

    otpStore.delete(`phone:${req.user.id}`);

    res.json({
      success: true,
      message: 'Phone verified successfully'
    });
  } catch (error) {
    console.error('Verify phone error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying phone'
    });
  }
});

// Resend OTP
router.post('/resend-otp', authenticateToken, [
  body('type').isIn(['email', 'phone']),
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

    const { type } = req.body;

    const [users] = await promisePool.query(
      `SELECT id, email, phone, email_verified, phone_verified FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];

    if (type === 'email' && user.email_verified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    if (type === 'phone' && user.phone_verified) {
      return res.status(400).json({
        success: false,
        message: 'Phone already verified'
      });
    }

    const otp = generateOTP();
    const key = `${type}:${req.user.id}`;
    otpStore.set(key, { otp, expires: Date.now() + 10 * 60 * 1000 });

    if (type === 'email') {
      await sendEmailOTP(user.email, otp);
    } else {
      await sendSMSOTP(user.phone, otp);
    }

    res.json({
      success: true,
      message: `OTP sent to your ${type}`
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending OTP'
    });
  }
});

// Forgot Password
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail(),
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

    const { email } = req.body;

    const [users] = await promisePool.query(
      'SELECT id, name, email FROM users WHERE email = ?',
      [email]
    );

    if (users.length > 0) {
      const user = users[0];
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetExpires = Date.now() + 60 * 60 * 1000;

      otpStore.set(`reset:${user.id}`, { token: resetToken, expires: resetExpires });

      const resetUrl = `${process.env.FRONTEND_URL || 'https://komprai.app.br'}/esqueci-senha/reset?token=${resetToken}&id=${user.id}`;
      
      await transporter.sendMail({
        from: process.env.SMTP_USER || 'noreply@komprai.com',
        to: email,
        subject: 'Recuperação de Senha - KOMPRAI',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #FFC300;">KOMPRAI</h1>
            <h2>Recuperação de Senha</h2>
            <p>Olá ${user.name},</p>
            <p>Você solicitou a recuperação de senha. Clique no link abaixo para redefinir sua senha:</p>
            <div style="margin: 30px 0;">
              <a href="${resetUrl}" style="background: #FFC300; color: #0A0A0A; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Redefinir Senha
              </a>
            </div>
            <p>Este link expira em 1 hora.</p>
            <p>Se você não solicitou esta recuperação, ignore este email.</p>
          </div>
        `,
      });
    }

    res.json({
      success: true,
      message: 'If the email exists, a password reset link has been sent'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing request'
    });
  }
});

// Reset Password
router.post('/reset-password', [
  body('token').notEmpty(),
  body('userId').notEmpty(),
  body('password').isLength({ min: 6 }),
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

    const { token, userId, password } = req.body;

    const stored = otpStore.get(`reset:${userId}`);

    if (!stored || stored.expires < Date.now() || stored.token !== token) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await promisePool.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [passwordHash, userId]
    );

    otpStore.delete(`reset:${userId}`);

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting password'
    });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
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

    const { email, password } = req.body;

    const [users] = await promisePool.query(
      'SELECT id, email, phone, password_hash, name, username, role, is_active FROM users WHERE email = ?',
      [email]
    );

    if (!users.length) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const user = users[0];

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive'
      });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          name: user.name,
          username: user.username,
          role: user.role
        },
        tokens: {
          accessToken,
          refreshToken
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Refresh Token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token required'
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const [users] = await promisePool.query(
      'SELECT id, email, phone, name, username, role, is_active FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (!users.length || !users[0].is_active) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    const user = users[0];

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    res.json({
      success: true,
      data: {
        accessToken
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await promisePool.query(
      `SELECT id, email, phone, name, username, cpf, role, email_verified, phone_verified, created_at 
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const [addresses] = await promisePool.query(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );

    res.json({
      success: true,
      data: {
        user: users[0],
        addresses
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user data'
    });
  }
});

// Verify CEP
router.post('/verify-cep', async (req, res) => {
  try {
    const { cep } = req.body;

    if (!cep) {
      return res.status(400).json({
        success: false,
        message: 'CEP is required'
      });
    }

    const axios = require('axios');
    const cleanCEP = cep.replace(/\D/g, '');
    
    if (cleanCEP.length !== 8) {
      return res.status(400).json({
        success: false,
        message: 'Invalid CEP'
      });
    }

    const response = await axios.get(`https://viacep.com.br/ws/${cleanCEP}/json/`);

    if (response.data.erro) {
      return res.status(400).json({
        success: false,
        message: 'CEP not found'
      });
    }

    res.json({
      success: true,
      data: {
        street: response.data.logradouro || '',
        neighborhood: response.data.bairro || '',
        city: response.data.localidade || '',
        state: response.data.uf || '',
        zipCode: cleanCEP
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying CEP'
    });
  }
});

module.exports = router;
