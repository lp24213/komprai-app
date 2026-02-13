// Cloudflare Workers API for KOMPRAI
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { jwt } from 'hono/jwt';
import { HTTPException } from 'hono/http-exception';
import { getCookie, setCookie } from 'hono/cookie';

// Initialize Hono app
const app = new Hono();

// Security middleware - Forçar HTTPS e adicionar headers de segurança
app.use('/*', async (c, next) => {
  const url = new URL(c.req.url);
  
  // Forçar HTTPS
  if (url.protocol === 'http:' && c.env.ENVIRONMENT === 'production') {
    url.protocol = 'https:';
    return c.redirect(url.toString(), 301);
  }
  
  // Adicionar headers de segurança
  c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'geolocation=(self "https://komprai.app.br"), microphone=(), camera=()');
  c.header('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.cloudflare.com https://*.pages.dev https://static.cloudflareinsights.com https://api.map.baidu.com https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://komprai.app.br https://*.komprai.app.br https://backend-komprai.workers.dev wss://backend-komprai.workers.dev https://api.asaas.com https://sandbox.asaas.com https://viacep.com.br https://www.receitaws.com.br https://brasilapi.com.br https://cep.awesomeapi.com.br https://cep.la https://api.postmon.com.br https://api.cnpjs.dev http://ip-api.com https://ipapi.co https://ip-api.io http://ipwhois.app https://ipinfo.io https://freegeoip.app https://api.map.baidu.com https://*.baidu.com https://www.google-analytics.com https://www.googletagmanager.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self';");
  
  await next();
});

// CORS middleware - PERMITIR TUDO
app.use('/*', cors({
  origin: '*',
  credentials: false,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposeHeaders: ['Content-Length', 'X-Request-Id'],
  maxAge: 86400,
}));

// Helper functions
function generateUUID() {
  return crypto.randomUUID();
}

// JWT Sign function using Web Crypto API
async function signJWT(payload, secret, expiresIn = '15m') {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  // Calculate expiration
  const now = Math.floor(Date.now() / 1000);
  let exp = now + (15 * 60); // Default 15 minutes
  if (expiresIn.includes('d')) {
    exp = now + (parseInt(expiresIn) * 24 * 60 * 60);
  } else if (expiresIn.includes('h')) {
    exp = now + (parseInt(expiresIn) * 60 * 60);
  } else if (expiresIn.includes('m')) {
    exp = now + (parseInt(expiresIn) * 60);
  }

  const tokenPayload = {
    ...payload,
    iat: now,
    exp: exp
  };

  // Encode header and payload
  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(tokenPayload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  // Create signature
  const message = `${encodedHeader}.${encodedPayload}`;
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const messageData = encoder.encode(message);

  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, messageData);
  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

// Função para gerar hash de rota (criptografia de IDs nas URLs)
// Gera IDs numéricos longos como Google Play Console: 5106054655236535648
function generateRouteHash(id, type = 'default', secret = null) {
  if (!id) return null;
  
  const routeSecret = secret || 'komprai-secret-key-2024';
  const input = `${type}:${id}:${routeSecret}`;
  
  // Função hash determinística
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  // Caracteres permitidos: letras minúsculas, maiúsculas, números e símbolos
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const symbols = '!@#$%&*+-=?_';
  const allChars = lowercase + uppercase + numbers + symbols;
  
  // Gerar hash baseado no input
  const idHash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const typeHash = type.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  // Combinar hashes para gerar string única
  const combinedHash = Math.abs(hash) + idHash * 1000 + typeHash * 100;
  
  // Gerar string de 20-24 caracteres com mix de números, letras e símbolos
  let result = '';
  let seed = combinedHash;
  
  // Garantir que tenha pelo menos 1 de cada tipo no início
  result = lowercase[Math.abs(hash) % lowercase.length];
  result += uppercase[Math.abs(idHash) % uppercase.length];
  result += numbers[Math.abs(typeHash) % numbers.length];
  result += symbols[Math.abs(combinedHash) % symbols.length];
  
  // Preencher o resto
  for (let i = 4; i < 22; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const charIndex = seed % allChars.length;
    result += allChars[charIndex];
  }
  
  // Garantir que tenha mix de todos os tipos
  const finalResult = result.substring(0, 22);
  
  // Adicionar mais caracteres se necessário para garantir 20-24 caracteres
  if (finalResult.length < 20) {
    const extra = Math.abs(combinedHash).toString().substring(0, 20 - finalResult.length);
    return finalResult + extra;
  }
  
  return finalResult.substring(0, 24);
}

function formatCPF(value) {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length <= 11) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  return value.slice(0, 14);
}

function formatCNPJ(value) {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length <= 14) {
    return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  return value.slice(0, 18);
}

function formatPhone(value) {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return cleaned;
}

function formatCEP(value) {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length <= 8) {
    return cleaned.replace(/(\d{5})(\d{3})/, '$1-$2');
  }
  return value.slice(0, 9);
}

// Validate CPF
function validateCPF(cpf) {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cleaned)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned.charAt(i)) * (10 - i);
  }
  let digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  if (digit !== parseInt(cleaned.charAt(9))) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned.charAt(i)) * (11 - i);
  }
  digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  return digit === parseInt(cleaned.charAt(10));
}

// Validate CNPJ
function validateCNPJ(cnpj) {
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cleaned)) return false;

  let length = cleaned.length - 2;
  let numbers = cleaned.substring(0, length);
  const digits = cleaned.substring(length);
  let sum = 0;
  let pos = length - 7;

  for (let i = length; i >= 1; i--) {
    sum += parseInt(numbers.charAt(length - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (result !== parseInt(digits.charAt(0))) return false;

  length = length + 1;
  numbers = cleaned.substring(0, length);
  sum = 0;
  pos = length - 7;

  for (let i = length; i >= 1; i--) {
    sum += parseInt(numbers.charAt(length - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  return result === parseInt(digits.charAt(1));
}

// Auth middleware
async function authenticateToken(c, next) {
  // Tentar pegar token do header Authorization primeiro
  const authHeader = c.req.header('authorization');
  let token = authHeader && authHeader.split(' ')[1];

  // Se não tiver no header, tentar pegar do cookie
  if (!token) {
    token = getCookie(c, 'accessToken');
  }

  if (!token) {
    throw new HTTPException(401, { message: 'Access token required' });
  }

  try {
    const payload = await jwt.verify(token, c.env.JWT_SECRET);
    c.set('user', payload);
    await next();
  } catch (error) {
    throw new HTTPException(401, { message: 'Invalid or expired token' });
  }
}

// Health check
app.get('/health', (c) => {
  return c.json({
    success: true,
    message: 'KOMPRAI API is running on Cloudflare Workers',
    timestamp: new Date().toISOString(),
    environment: c.env.ENVIRONMENT
  });
});

// ========== AUTH ROUTES ==========

// Check username availability
app.get('/api/auth/check-username', async (c) => {
  const username = c.req.query('username');
  if (!username || username.length < 3) {
    return c.json({ success: true, available: false });
  }

  const result = await c.env.DB.prepare(
    'SELECT id FROM users WHERE username = ?'
  ).bind(username).first();

  return c.json({
    success: true,
    available: !result
  });
});

// Check email availability
app.get('/api/auth/check-email', async (c) => {
  const email = c.req.query('email');
  if (!email || !email.includes('@')) {
    return c.json({ success: true, available: false });
  }

  const result = await c.env.DB.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).bind(email).first();

  return c.json({
    success: true,
    available: !result
  });
});

// Check CPF availability
app.get('/api/auth/check-cpf', async (c) => {
  const cpf = c.req.query('cpf');
  if (!cpf || cpf.replace(/\D/g, '').length !== 11) {
    return c.json({ success: true, available: false, invalid: true });
  }

  const formattedCPF = formatCPF(cpf);
  if (!validateCPF(formattedCPF)) {
    return c.json({ success: true, available: false, invalid: true });
  }

  const result = await c.env.DB.prepare(
    'SELECT id FROM users WHERE cpf = ?'
  ).bind(formattedCPF).first();

  return c.json({
    success: true,
    available: !result
  });
});

// Check CNPJ availability
app.get('/api/auth/check-cnpj', async (c) => {
  const cnpj = c.req.query('cnpj');
  const cleanCNPJ = cnpj ? cnpj.replace(/\D/g, '') : '';
  
  if (!cnpj || cleanCNPJ.length !== 14) {
    return c.json({ success: true, available: false, invalid: true, message: 'CNPJ deve ter 14 dígitos' });
  }

  // VALIDAR CNPJ ANTES DE TUDO
  if (!validateCNPJ(cleanCNPJ)) {
    return c.json({ success: true, available: false, invalid: true, message: 'CNPJ inválido' });
  }

  const formattedCNPJ = formatCNPJ(cleanCNPJ);

  const result = await c.env.DB.prepare(
    'SELECT id FROM vendors WHERE cnpj = ?'
  ).bind(formattedCNPJ).first();

  return c.json({
    success: true,
    available: !result,
    invalid: false
  });
});

// Verify CNPJ - Buscar dados na ReceitaWS
app.post('/api/auth/verify-cnpj', async (c) => {
  try {
    const body = await c.req.json();
    const { cnpj } = body;

    if (!cnpj) {
      throw new HTTPException(400, { message: 'CNPJ is required' });
    }

    const cleanCNPJ = cnpj.replace(/\D/g, '');
    if (cleanCNPJ.length !== 14) {
      throw new HTTPException(400, { message: 'Invalid CNPJ' });
    }

    // Validar CNPJ antes de buscar
    const formattedCNPJ = formatCNPJ(cleanCNPJ);
    if (!validateCNPJ(formattedCNPJ)) {
      throw new HTTPException(400, { message: 'Invalid CNPJ format' });
    }

    // Buscar em TODAS as APIs de CNPJ - ReceitaWS, BrasilAPI, Receita Federal direto
    const apis = [
      fetch(`https://www.receitaws.com.br/v1/${cleanCNPJ}`).then(r => r.json()).catch(() => null),
      fetch(`https://brasilapi.com.br/api/cnpj/v1/${cleanCNPJ}`).then(r => r.json()).catch(() => null),
      fetch(`https://api.cnpjs.dev/${cleanCNPJ}`).then(r => r.json()).catch(() => null),
      fetch(`https://www.receitaws.com.br/v2/${cleanCNPJ}`).then(r => r.json()).catch(() => null),
    ];

    const results = await Promise.allSettled(apis);
    let cnpjData = null;

    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        const data = result.value;
        
        // ReceitaWS
        if (data.nome && data.status !== 'ERROR') {
          cnpjData = {
            name: data.nome || '',
            fantasy: data.fantasia || '',
            email: data.email || '',
            phone: data.telefone || '',
            cep: data.cep ? data.cep.replace(/\D/g, '') : '',
            street: data.logradouro || '',
            number: data.numero || '',
            complement: data.complemento || '',
            neighborhood: data.bairro || '',
            city: data.municipio || '',
            state: data.uf || '',
            cnpj: formattedCNPJ,
            valid: true
          };
          break;
        }
        
        // BrasilAPI
        if (data.razao_social) {
          cnpjData = {
            name: data.razao_social || '',
            fantasy: data.nome_fantasia || '',
            email: data.email || '',
            phone: data.telefone || '',
            cep: data.cep ? data.cep.replace(/\D/g, '') : '',
            street: data.logradouro || '',
            number: data.numero || '',
            complement: data.complemento || '',
            neighborhood: data.bairro || '',
            city: data.municipio || '',
            state: data.uf || '',
            cnpj: formattedCNPJ,
            valid: true
          };
          break;
        }
        
        // cnpjs.dev
        if (data.razao_social || data.nome) {
          cnpjData = {
            name: data.razao_social || data.nome || '',
            fantasy: data.nome_fantasia || data.fantasia || '',
            email: data.email || '',
            phone: data.telefone || '',
            cep: data.cep ? data.cep.replace(/\D/g, '') : '',
            street: data.logradouro || '',
            number: data.numero || '',
            complement: data.complemento || '',
            neighborhood: data.bairro || '',
            city: data.municipio || data.cidade || '',
            state: data.uf || '',
            cnpj: formattedCNPJ,
            valid: true
          };
          break;
        }
      }
    }

    if (!cnpjData) {
      return c.json({
        success: true,
        data: {
          cnpj: formattedCNPJ,
          valid: true,
          name: '',
          fantasy: '',
          email: '',
          phone: '',
          cep: '',
          street: '',
          number: '',
          complement: '',
          neighborhood: '',
          city: '',
          state: ''
        }
      });
    }

    return c.json({
      success: true,
      data: cnpjData
    });
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error;
    }
    throw new HTTPException(500, { message: 'Error verifying CNPJ' });
  }
});

// Register
app.post('/api/auth/register', async (c) => {
  try {
    const body = await c.req.json();
    const { email, phone, password, name, username, cpf, cnpj, turnstileToken } = body;

    // Validations
    if (!email || !phone || !password || !name) {
      throw new HTTPException(400, { message: 'Missing required fields' });
    }

    // Verificar Turnstile
    if (!turnstileToken) {
      throw new HTTPException(400, { message: 'Verificação de segurança obrigatória' });
    }

    const TURNSTILE_SECRET = '0x4AAAAAACCg4C-xtE_xqage9CvijWynQbo';
    const isValid = await verifyTurnstile(turnstileToken, TURNSTILE_SECRET);
    if (!isValid) {
      throw new HTTPException(400, { message: 'Verificação de segurança falhou. Tente novamente.' });
    }

    if (cpf && !validateCPF(cpf.replace(/\D/g, ''))) {
      throw new HTTPException(400, { message: 'Invalid CPF' });
    }

    if (cnpj && !validateCNPJ(cnpj.replace(/\D/g, ''))) {
      throw new HTTPException(400, { message: 'Invalid CNPJ' });
    }

    // Check duplicates - GARANTIR que não haja duplicatas
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = formatPhone(phone);
    const normalizedUsername = username ? username.trim().toLowerCase() : null;
    const normalizedCPF = cpf ? formatCPF(cpf.replace(/\D/g, '')) : null;
    const normalizedCNPJ = cnpj ? formatCNPJ(cnpj.replace(/\D/g, '')) : null;
    
    // Verificar duplicatas de forma mais específica
    const emailCheck = await c.env.DB.prepare(
      'SELECT id FROM users WHERE LOWER(email) = ?'
    ).bind(normalizedEmail).first();

    if (emailCheck) {
      throw new HTTPException(400, { message: 'Este email já está cadastrado' });
    }

    const phoneCheck = await c.env.DB.prepare(
      'SELECT id FROM users WHERE phone = ?'
    ).bind(normalizedPhone).first();

    if (phoneCheck) {
      throw new HTTPException(400, { message: 'Este telefone já está cadastrado' });
    }

    if (normalizedCPF) {
      const cpfCheck = await c.env.DB.prepare(
        'SELECT id FROM users WHERE cpf = ?'
      ).bind(normalizedCPF).first();

      if (cpfCheck) {
        throw new HTTPException(400, { message: 'Este CPF já está cadastrado' });
      }
    }

    if (normalizedCNPJ) {
      const cnpjCheck = await c.env.DB.prepare(
        'SELECT id FROM users WHERE cnpj = ?'
      ).bind(normalizedCNPJ).first();

      if (cnpjCheck) {
        throw new HTTPException(400, { message: 'Este CNPJ já está cadastrado' });
      }
    }

    if (normalizedUsername) {
      const usernameCheck = await c.env.DB.prepare(
        'SELECT id FROM users WHERE LOWER(username) = ?'
      ).bind(normalizedUsername).first();

      if (usernameCheck) {
        throw new HTTPException(400, { message: 'Este username já está em uso' });
      }
    }

    // Hash password
    const passwordHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(password + c.env.JWT_SECRET)
    ).then(hash => Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join(''));

    const userId = generateUUID();

    // Insert user - GARANTIR que todos os campos estejam corretos
    try {
    await c.env.DB.prepare(
      `INSERT INTO users (id, email, phone, password_hash, name, username, cpf, cnpj, role, email_verified, phone_verified, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'customer', 0, 0, 1)`
    ).bind(
      userId,
        normalizedEmail,
        normalizedPhone,
      passwordHash,
        name.trim(),
        normalizedUsername,
        normalizedCPF,
        normalizedCNPJ
    ).run();
    } catch (dbError) {
      console.error('Erro ao inserir usuário no banco:', dbError);
      throw new HTTPException(500, { message: 'Erro ao criar conta. Tente novamente.' });
    }

    // Generate tokens
    const accessToken = await signJWT(
      { userId, email, role: 'customer' },
      c.env.JWT_SECRET,
      '15m'
    );

    const refreshToken = await signJWT(
      { userId },
      c.env.JWT_REFRESH_SECRET,
      '30d'
    );

    // Generate OTPs
    const emailOTP = Math.floor(100000 + Math.random() * 900000).toString();
    const phoneOTP = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTPs (in production, use KV or Durable Objects)
    const otpId1 = generateUUID();
    const otpId2 = generateUUID();
    
    await c.env.DB.prepare(
      'INSERT INTO otp_store (id, user_id, type, otp, expires_at) VALUES (?, ?, ?, ?, ?)'
    ).bind(otpId1, userId, 'email', emailOTP, Date.now() + 10 * 60 * 1000).run();
    
    await c.env.DB.prepare(
      'INSERT INTO otp_store (id, user_id, type, otp, expires_at) VALUES (?, ?, ?, ?, ?)'
    ).bind(otpId2, userId, 'phone', phoneOTP, Date.now() + 10 * 60 * 1000).run();

    return c.json({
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
    }, 201);
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error;
    }
    throw new HTTPException(500, { message: error.message || 'Error registering user' });
  }
});

// Rota para verificar Turnstile token
app.post('/api/turnstile/verify', async (c) => {
  try {
    const body = await c.req.json();
    const { token } = body;

    if (!token) {
      throw new HTTPException(400, { message: 'Token Turnstile obrigatório' });
    }

    const TURNSTILE_SECRET = '0x4AAAAAACCg4C-xtE_xqage9CvijWynQbo';
    const isValid = await verifyTurnstile(token, TURNSTILE_SECRET);

    return c.json({
      success: isValid,
      message: isValid ? 'Token válido' : 'Token inválido'
    });
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error;
    }
    throw new HTTPException(500, { message: 'Erro ao verificar Turnstile' });
  }
});

// Função para verificar Turnstile token
async function verifyTurnstile(token, secret) {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret, response: token })
  });
  const data = await response.json();
  return data.success === true;
}

// Login
app.post('/api/auth/login', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, turnstileToken } = body;

    if (!email || !password) {
      throw new HTTPException(400, { message: 'Email e senha são obrigatórios' });
    }

    // Verificar Turnstile
    if (!turnstileToken) {
      throw new HTTPException(400, { message: 'Verificação de segurança obrigatória' });
    }

    const TURNSTILE_SECRET = '0x4AAAAAACCg4C-xtE_xqage9CvijWynQbo';
    const isValid = await verifyTurnstile(turnstileToken, TURNSTILE_SECRET);
    if (!isValid) {
      throw new HTTPException(400, { message: 'Verificação de segurança falhou. Tente novamente.' });
    }

    // Normalizar email (lowercase)
    const normalizedEmail = email.toLowerCase().trim();

    // Get user - buscar por email normalizado
    const user = await c.env.DB.prepare(
      'SELECT * FROM users WHERE LOWER(email) = ? AND is_active = 1'
    ).bind(normalizedEmail).first();

    if (!user) {
      throw new HTTPException(401, { message: 'Email ou senha inválidos' });
    }

    // Verify password
    const passwordHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(password + c.env.JWT_SECRET)
    ).then(hash => Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join(''));

    if (user.password_hash !== passwordHash) {
      throw new HTTPException(401, { message: 'Email ou senha inválidos' });
    }

    // Generate tokens
    const accessToken = await signJWT(
      { userId: user.id, email: user.email, role: user.role },
      c.env.JWT_SECRET,
      '15m'
    );

    const refreshToken = await signJWT(
      { userId: user.id },
      c.env.JWT_REFRESH_SECRET,
      '30d'
    );

    // Definir cookies httpOnly, secure, sameSite
    setCookie(c, 'accessToken', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 900 // 15 minutos
    });

    setCookie(c, 'refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 2592000 // 30 dias
    });

    return c.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          name: user.name,
          username: user.username,
          role: user.role,
          email_verified: user.email_verified || 0,
          phone_verified: user.phone_verified || 0
        },
        tokens: {
          accessToken,
          refreshToken
        }
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    if (error instanceof HTTPException) {
      throw error;
    }
    throw new HTTPException(500, { message: 'Erro ao fazer login. Tente novamente.' });
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, async (c) => {
  const user = c.get('user');

  const dbUser = await c.env.DB.prepare(
    'SELECT id, email, phone, name, username, avatar_url, cpf, cnpj, role, email_verified, phone_verified, created_at FROM users WHERE id = ?'
  ).bind(user.userId).first();

  if (!dbUser) {
    throw new HTTPException(404, { message: 'User not found' });
  }

  const addresses = await c.env.DB.prepare(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC'
  ).bind(user.userId).all();

  return c.json({
    success: true,
    data: {
      user: dbUser,
      addresses: addresses.results || []
    }
  });
});

// Verify CEP
app.post('/api/auth/verify-cep', async (c) => {
  try {
    const body = await c.req.json();
    const { cep } = body;

    if (!cep) {
      throw new HTTPException(400, { message: 'CEP é obrigatório' });
    }

    const cleanCEP = cep.replace(/\D/g, '');
    if (cleanCEP.length !== 8) {
      throw new HTTPException(400, { message: 'CEP deve ter 8 dígitos' });
    }

    // Tentar TODAS as APIs de CEP em paralelo - GARANTIR QUE FUNCIONE
    const apis = [
      fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`, { 
        headers: { 'Accept': 'application/json' }
      }).then(async r => {
        if (!r.ok) throw new Error(`ViaCEP: ${r.status}`);
        return r.json();
      }).catch(e => { console.error('ViaCEP error:', e); return null; }),
      
      fetch(`https://brasilapi.com.br/api/cep/v1/${cleanCEP}`, {
        headers: { 'Accept': 'application/json' }
      }).then(async r => {
        if (!r.ok) throw new Error(`BrasilAPI: ${r.status}`);
        return r.json();
      }).catch(e => { console.error('BrasilAPI error:', e); return null; }),
      
      fetch(`https://cep.awesomeapi.com.br/json/${cleanCEP}`, {
        headers: { 'Accept': 'application/json' }
      }).then(async r => {
        if (!r.ok) throw new Error(`AwesomeAPI: ${r.status}`);
        return r.json();
      }).catch(e => { console.error('AwesomeAPI error:', e); return null; }),
      
      fetch(`https://cep.la/${cleanCEP}`, {
        headers: { 'Accept': 'application/json' }
      }).then(async r => {
        if (!r.ok) throw new Error(`CEP.la: ${r.status}`);
        return r.json();
      }).catch(e => { console.error('CEP.la error:', e); return null; }),
      
      fetch(`https://api.postmon.com.br/v1/cep/${cleanCEP}`, {
        headers: { 'Accept': 'application/json' }
      }).then(async r => {
        if (!r.ok) throw new Error(`Postmon: ${r.status}`);
        return r.json();
      }).catch(e => { console.error('Postmon error:', e); return null; }),
    ];

    const results = await Promise.allSettled(apis);
    let cepData = null;

    // Processar resultados - GARANTIR QUE ENCONTRE
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        const data = result.value;
        
        // ViaCEP format
        if (data.logradouro && !data.erro && data.localidade) {
          cepData = {
        street: data.logradouro || '',
        neighborhood: data.bairro || '',
        city: data.localidade || '',
        state: data.uf || '',
        zipCode: cleanCEP
          };
          break;
        }
        
        // BrasilAPI format
        if (data.street && data.city) {
          cepData = {
            street: data.street || '',
            neighborhood: data.neighborhood || data.district || '',
            city: data.city || '',
            state: data.state || '',
            zipCode: cleanCEP
          };
          break;
        }
        
        // AwesomeAPI format
        if (data.address && data.city) {
          cepData = {
            street: data.address || '',
            neighborhood: data.district || '',
            city: data.city || '',
            state: data.state || '',
            zipCode: cleanCEP
          };
          break;
        }
        
        // CEP.la format
        if (data.logradouro && data.cidade) {
          cepData = {
            street: data.logradouro || '',
            neighborhood: data.bairro || '',
            city: data.cidade || '',
            state: data.uf || '',
            zipCode: cleanCEP
          };
          break;
        }
        
        // Postmon format
        if (data.logradouro && data.cidade) {
          cepData = {
            street: data.logradouro || '',
            neighborhood: data.bairro || '',
            city: data.cidade || '',
            state: data.estado || '',
            zipCode: cleanCEP
          };
          break;
        }
      }
    }
    
    if (!cepData) {
      // Retornar sucesso mas com dados vazios ao invés de erro 400
      return c.json({
        success: true,
        data: {
          street: '',
          neighborhood: '',
          city: '',
          state: '',
          zipCode: cleanCEP
        },
        message: 'CEP não encontrado. Por favor, preencha os dados manualmente.'
      });
    }

    return c.json({
      success: true,
      data: cepData
    });
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error;
    }
    console.error('Erro ao verificar CEP:', error);
    throw new HTTPException(500, { message: 'Erro ao verificar CEP. Tente novamente.' });
  }
});

// ========== CHATBOT WITH WORKERS AI ==========
app.post('/api/chatbot/chat', async (c) => {
  try {
    const body = await c.req.json();
    const { message, conversation_id } = body;

    if (!message) {
      throw new HTTPException(400, { message: 'Message is required' });
    }

    const userMessage = message.toLowerCase().trim();

    // Buscar produtos, categorias e lojas
    const products = await c.env.DB.prepare(
      `SELECT p.*, v.store_name, v.id as vendor_id, c.name as category_name 
       FROM products p
       JOIN vendors v ON p.vendor_id = v.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_active = 1 
       AND (p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)
       LIMIT 10`
    ).bind(`%${userMessage}%`, `%${userMessage}%`, `%${userMessage}%`).all();

    const categories = await c.env.DB.prepare(
      `SELECT * FROM categories WHERE name LIKE ? OR slug LIKE ? LIMIT 5`
    ).bind(`%${userMessage}%`, `%${userMessage}%`).all();

    const vendors = await c.env.DB.prepare(
      `SELECT * FROM vendors WHERE store_name LIKE ? LIMIT 5`
    ).bind(`%${userMessage}%`).all();

    // Construir contexto para a IA
    const context = {
      products: (products.results || []).slice(0, 5).map(p => ({
        name: p.name,
        price: p.price,
        store: p.store_name,
        category: p.category_name
      })),
      categories: (categories.results || []).map(c => c.name),
      vendors: (vendors.results || []).map(v => v.store_name),
      totalProducts: products.results?.length || 0
    };

    // Detectar tipo de pergunta para resposta especializada
    const lowerMessage = userMessage.toLowerCase();
    const isAboutPlans = /plano|assinatura|mensalidade|preço|valor|quanto custa|quanto é|planos/i.test(lowerMessage);
    const isAboutDelivery = /entrega|delivery|tempo de entrega|quanto tempo|demora|frete|taxa de entrega/i.test(lowerMessage);
    const isAboutPayment = /pagamento|pix|cartão|boleto|como pagar|forma de pagamento|método de pagamento/i.test(lowerMessage);
    const isAboutCommission = /comissão|taxa|percentual|quanto recebo|quanto pago/i.test(lowerMessage);
    const isAboutVendor = /vendedor|lojista|parceiro|cadastrar loja|ser vendedor/i.test(lowerMessage);

    // Sistema de prompt inteligente para a IA
    const systemPrompt = `Você é o Kompra.ai, assistente virtual inteligente do KOMPRAI - o super-app de delivery mais completo do Brasil, similar ao iFood mas melhor.

Sua função é ajudar usuários a:
- Encontrar produtos, lojas e categorias
- Informar sobre preços, entregas e disponibilidade
- Recomendar produtos baseado em suas necessidades
- Explicar como funciona o KOMPRAI
- Responder dúvidas sobre cadastro, pedidos, pagamentos, planos e comissões

Sempre seja:
- Amigável, profissional e prestativo
- Conciso mas completo
- Use emojis quando apropriado
- Sugira produtos quando relevante
- Se não souber algo, seja honesto

INFORMAÇÕES IMPORTANTES DO KOMPRAI:

📦 PRODUTOS E ENTREGAS:
- Entregamos: mercado, comida, farmácia, bebidas, construção e muito mais
- Entrega rápida: 15-45 minutos (similar ao iFood)
- Funciona 24/7
- Cobertura: Todo o Brasil
- Taxa de entrega: varia por distância e loja (geralmente R$ 3-10)

💳 PAGAMENTOS (igual ao iFood, mas melhor):
- PIX: Pagamento instantâneo, sem taxas
- Cartão de Crédito: Parcelamento em até 12x
- Cartão de Débito: Aprovação imediata
- Boleto: Disponível para pedidos acima de R$ 50
- Todos os pagamentos são seguros e criptografados

🏪 PARA VENDEDORES/LOJISTAS:
- Plano único: R$ 30,00/mês (mensalidade fixa)
- Comissão: Apenas 3% por venda (muito menor que iFood!)
- Pagamento semanal automático para vendedores
- Painel completo de gestão
- Relatórios detalhados
- Suporte prioritário
- Produtos ilimitados
- Sem taxa de adesão

💰 SISTEMA DE COMISSÕES (estilo iFood, mas melhor):
- KOMPRAI recebe: 3% de comissão por venda + R$ 30 mensal do vendedor
- Vendedor recebe: 97% do valor da venda (após comissão)
- Pagamento ao vendedor: Semanal, automático
- Transparência total: vendedor vê todas as taxas antes de confirmar

Quando perguntarem sobre planos, valores, comissões ou ser vendedor, sempre mencione:
- R$ 30/mês de mensalidade
- 3% de comissão por venda (muito competitivo!)
- Pagamento semanal automático
- Painel completo de gestão`;

    // Use Workers AI para resposta inteligente
    let aiResponse;
    try {
      aiResponse = await c.env.AI.run('@cf/meta/llama-3-8b-instruct', {
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Contexto: ${JSON.stringify(context)}. Pergunta do usuário: ${message}`
          }
        ],
        max_tokens: 800,
        temperature: 0.7
      });
    } catch (aiError) {
      console.error('AI error:', aiError);
      aiResponse = null;
    }

    let response = aiResponse?.response || '';
    
    // Respostas específicas para perguntas comuns (antes da IA)
    if (isAboutPlans || isAboutVendor) {
      response = `🏪 **PLANOS PARA VENDEDORES** 🏪\n\n`;
      response += `No KOMPRAI, temos um plano único e transparente:\n\n`;
      response += `💰 **Mensalidade:** R$ 30,00/mês\n`;
      response += `💵 **Comissão:** Apenas 3% por venda (muito menor que iFood!)\n\n`;
      response += `✅ **O que está incluído:**\n`;
      response += `• Produtos ilimitados\n`;
      response += `• Painel completo de gestão\n`;
      response += `• Relatórios detalhados de vendas\n`;
      response += `• Suporte prioritário\n`;
      response += `• Pagamento semanal automático\n`;
      response += `• Promoções e destaques\n`;
      response += `• Gestão de entregas\n`;
      response += `• Dashboard em tempo real\n\n`;
      response += `Quer se cadastrar como vendedor? Acesse /vendedor/cadastro 🚀`;
    } else if (isAboutCommission) {
      response = `💰 **SISTEMA DE COMISSÕES KOMPRAI** 💰\n\n`;
      response += `Nossa comissão é uma das mais competitivas do mercado:\n\n`;
      response += `📊 **Para Vendedores:**\n`;
      response += `• Mensalidade: R$ 30,00/mês\n`;
      response += `• Comissão: 3% por venda\n`;
      response += `• Você recebe: 97% do valor da venda\n`;
      response += `• Pagamento: Semanal, automático\n\n`;
      response += `💡 **Comparação:**\n`;
      response += `• iFood: ~25-30% de comissão\n`;
      response += `• Rappi: ~20-25% de comissão\n`;
      response += `• KOMPRAI: Apenas 3%! 🎯\n\n`;
      response += `Muito mais vantajoso para você! 🚀`;
    } else if (isAboutDelivery) {
      response = `🚚 **ENTREGAS KOMPRAI** 🚚\n\n`;
      response += `Nossas entregas são rápidas e confiáveis:\n\n`;
      response += `⏱️ **Tempo de Entrega:**\n`;
      response += `• Entrega rápida: 15-45 minutos\n`;
      response += `• Funcionamento: 24/7\n\n`;
      response += `💰 **Taxa de Entrega:**\n`;
      response += `• Varia por distância e loja\n`;
      response += `• Geralmente: R$ 3-10\n`;
      response += `• Algumas lojas oferecem frete grátis acima de determinado valor\n\n`;
      response += `📍 **Cobertura:**\n`;
      response += `• Todo o Brasil\n`;
      response += `• Rastreamento em tempo real\n`;
      response += `• Você acompanha o entregador no mapa! 📍\n\n`;
      response += `Quer fazer um pedido? 🛒`;
    } else if (isAboutPayment) {
      response = `💳 **FORMAS DE PAGAMENTO** 💳\n\n`;
      response += `Aceitamos várias formas de pagamento (igual ao iFood, mas melhor):\n\n`;
      response += `✅ **PIX:**\n`;
      response += `• Pagamento instantâneo\n`;
      response += `• Sem taxas\n`;
      response += `• Aprovação imediata\n\n`;
      response += `✅ **Cartão de Crédito:**\n`;
      response += `• Parcelamento em até 12x\n`;
      response += `• Aprovação rápida\n`;
      response += `• Seguro e criptografado\n\n`;
      response += `✅ **Cartão de Débito:**\n`;
      response += `• Aprovação imediata\n`;
      response += `• Sem taxas\n\n`;
      response += `✅ **Boleto:**\n`;
      response += `• Disponível para pedidos acima de R$ 50\n`;
      response += `• Vencimento em até 3 dias\n\n`;
      response += `🔒 Todos os pagamentos são 100% seguros!`;
    } else if (!response || response.trim() === '') {
      // Se IA não respondeu ou resposta vazia, usar resposta inteligente baseada em contexto
      if (context.products.length > 0) {
        const topProduct = context.products[0];
        response = `Encontrei ${context.totalProducts} produto(s) relacionado(s) à sua busca! 🎯\n\n`;
        response += `Destaque: **${topProduct.name}** - R$ ${parseFloat(topProduct.price).toFixed(2)}\n`;
        response += `Loja: ${topProduct.store}\n\n`;
        response += `Quer ver mais produtos ou precisa de ajuda com algo específico?`;
      } else if (context.categories.length > 0) {
        response = `Encontrei a categoria: ${context.categories.join(', ')}! 📦\n\nQuer ver os produtos dessa categoria?`;
      } else if (context.vendors.length > 0) {
        response = `Encontrei a loja: ${context.vendors.join(', ')}! 🏪\n\nQuer ver os produtos dessa loja?`;
      } else {
        response = `Não encontrei resultados específicos para "${message}". 😔\n\nMas posso ajudar você a:\n• Buscar produtos por categoria\n• Encontrar lojas próximas\n• Explicar como funciona o KOMPRAI\n• Informar sobre planos e comissões\n• Dúvidas sobre entregas e pagamentos\n\nO que você gostaria de fazer?`;
      }
    }

    // Gerar sugestões inteligentes
    const suggestions = [];
    if (context.products.length > 0) {
      suggestions.push('Ver todos os produtos', 'Preços e ofertas');
    }
    if (context.categories.length > 0) {
      suggestions.push('Ver categorias');
    }
    if (suggestions.length === 0) {
      suggestions.push('Ver produtos', 'Ver lojas', 'Como funciona?');
    }

    return c.json({
      success: true,
      data: {
        response,
        products: products.results || [],
        categories: categories.results || [],
        vendors: vendors.results || [],
        suggestions
      }
    });
  } catch (error) {
    console.error('Chatbot error:', error);
    if (error instanceof HTTPException) throw error;
    return c.json({
      success: true,
      data: {
        response: 'Desculpe, ocorreu um erro ao processar sua mensagem. 😔\n\nMas estou aqui para ajudar! Você pode perguntar sobre:\n• Produtos e preços\n• Lojas e categorias\n• Como fazer pedidos\n• Formas de pagamento',
        products: [],
        suggestions: ['Ver produtos', 'Ver lojas', 'Como funciona?']
      }
    });
  }
});

// ========== PRODUCTS ROUTES ==========
app.get('/api/products', async (c) => {
  const search = c.req.query('search') || '';
  const category = c.req.query('category') || '';
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const offset = (page - 1) * limit;

  let query = `
    SELECT p.*, p.route_hash, v.store_name, v.id as vendor_id, v.route_hash as vendor_route_hash, c.name as category_name, c.slug as category_slug
    FROM products p
    JOIN vendors v ON p.vendor_id = v.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1 AND v.status = 'approved'
  `;
  const params = [];

  if (search) {
    query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category) {
    query += ' AND (c.slug = ? OR c.id = ?)';
    params.push(category, category);
  }

  query += ' ORDER BY p.is_featured DESC, p.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const productsResult = await c.env.DB.prepare(query).bind(...params).all();

  // Get total count
  const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM').replace(/ORDER BY.*/, '');
  const countResult = await c.env.DB.prepare(countQuery).bind(...params.slice(0, -2)).first();
  const total = countResult?.total || 0;

  // SEMPRE garantir que route_hash existe - gerar e salvar se não tiver
  const products = [];
  for (const product of productsResult.results || []) {
    // FORÇAR geração de route_hash se não existir
    if (!product.route_hash && product.id) {
      const routeHash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
      product.route_hash = routeHash;
      // SEMPRE SALVAR NO BANCO
      try {
        await c.env.DB.prepare('UPDATE products SET route_hash = ? WHERE id = ?').bind(routeHash, product.id).run();
      } catch (e) {
        // Ignorar erro
      }
    }
    // FORÇAR geração de vendor_route_hash se não existir
    if (!product.vendor_route_hash && product.vendor_id) {
      product.vendor_route_hash = generateRouteHash(product.vendor_id, 'vendor', c.env.JWT_SECRET);
    }
    // GARANTIR que route_hash existe antes de adicionar
    if (!product.route_hash) {
      product.route_hash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
    }
    products.push(product);
  }

  // Sempre retornar no formato padrão
  return c.json({
    success: true,
    data: {
      products: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  });
});

app.get('/api/products/:id', async (c) => {
  let id = c.req.param('id');

  // Decodificar ID da URL (pode ser route_hash criptografado)
  const decodedId = decodeURIComponent(id);
  
  // Se for um hash (20-24 caracteres com números, letras e símbolos), é route_hash, não ID
  const isHash = /^[a-zA-Z0-9!@#$%&*+\-=?_]{20,24}$/.test(id);
  
  let productResult = null;
  
  // Se for hash, buscar direto por route_hash
  if (isHash) {
    productResult = await c.env.DB.prepare(
    `SELECT p.*, v.store_name, v.id as vendor_id, v.user_id as vendor_user_id,
            c.name as category_name, c.slug as category_slug
     FROM products p
     JOIN vendors v ON p.vendor_id = v.id
     LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.route_hash = ? AND p.is_active = 1`
    ).bind(id).first();
  } else {
    // Se não for número longo, tentar buscar pelo ID direto primeiro
    productResult = await c.env.DB.prepare(
      `SELECT p.*, p.route_hash, v.store_name, v.id as vendor_id, v.user_id as vendor_user_id, v.route_hash as vendor_route_hash,
              c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN vendors v ON p.vendor_id = v.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? AND p.is_active = 1`
    ).bind(id).first();
    
    // Se não encontrou, buscar por route_hash
    if (!productResult) {
      productResult = await c.env.DB.prepare(
        `SELECT p.*, p.route_hash, v.store_name, v.id as vendor_id, v.user_id as vendor_user_id, v.route_hash as vendor_route_hash,
                c.name as category_name, c.slug as category_slug
         FROM products p
         JOIN vendors v ON p.vendor_id = v.id
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE (p.route_hash = ? OR p.route_hash = ?) AND p.is_active = 1`
      ).bind(id, decodedId).first();
    }
  }

  if (!productResult) {
    throw new HTTPException(404, { message: 'Product not found' });
  }

  // Adicionar route_hash se não existir E SALVAR NO BANCO
  const product = { ...productResult };
  if (!product.route_hash && product.id) {
    const routeHash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
    product.route_hash = routeHash;
    // Salvar no banco
    try {
      await c.env.DB.prepare('UPDATE products SET route_hash = ? WHERE id = ?').bind(routeHash, product.id).run();
    } catch (e) {
      // Ignorar erro se já existir
    }
  }
  if (!product.vendor_route_hash && product.vendor_id) {
    product.vendor_route_hash = generateRouteHash(product.vendor_id, 'vendor', c.env.JWT_SECRET);
  }

  return c.json({
    success: true,
    data: { product }
  });
});

// ========== CATEGORIES ==========
app.get('/api/categories', async (c) => {
  const categories = await c.env.DB.prepare(
    'SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC'
  ).all();

  return c.json({
    success: true,
    data: { categories: categories.results || [] }
  });
});

app.get('/api/categories/:slug', async (c) => {
  const slug = c.req.param('slug');

  const category = await c.env.DB.prepare(
    'SELECT * FROM categories WHERE slug = ? AND is_active = 1'
  ).bind(slug).first();

  if (!category) {
    throw new HTTPException(404, { message: 'Category not found' });
  }

  return c.json({
    success: true,
    data: { category }
  });
});

// Buscar produtos de uma categoria
app.get('/api/categories/:slug/products', async (c) => {
  const slug = c.req.param('slug');

  // Buscar categoria primeiro
  const category = await c.env.DB.prepare(
    'SELECT * FROM categories WHERE slug = ? AND is_active = 1'
  ).bind(slug).first();

  if (!category) {
    throw new HTTPException(404, { message: 'Category not found' });
  }

  // Buscar produtos da categoria
  const productsResult = await c.env.DB.prepare(
    `SELECT p.*, p.route_hash, v.store_name, v.id as vendor_id, v.route_hash as vendor_route_hash, c.name as category_name
     FROM products p
     JOIN vendors v ON p.vendor_id = v.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE (p.category_id = ? OR c.slug = ?) AND p.is_active = 1 AND v.status = 'approved'
     ORDER BY p.is_featured DESC, p.created_at DESC`
  ).bind(category.id, slug).all();

  // SEMPRE garantir que route_hash existe - gerar e salvar se não tiver
  const products = [];
  for (const product of productsResult.results || []) {
    // FORÇAR geração de route_hash se não existir
    if (!product.route_hash && product.id) {
      const routeHash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
      product.route_hash = routeHash;
      // SEMPRE SALVAR NO BANCO
      try {
        await c.env.DB.prepare('UPDATE products SET route_hash = ? WHERE id = ?').bind(routeHash, product.id).run();
      } catch (e) {
        // Ignorar erro
      }
    }
    // FORÇAR geração de vendor_route_hash se não existir
    if (!product.vendor_route_hash && product.vendor_id) {
      product.vendor_route_hash = generateRouteHash(product.vendor_id, 'vendor', c.env.JWT_SECRET);
    }
    // GARANTIR que route_hash existe antes de adicionar
    if (!product.route_hash) {
      product.route_hash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
    }
    products.push(product);
  }

  return c.json({
    success: true,
    data: { products }
  });
});

// ========== VENDORS ==========
app.get('/api/vendors', async (c) => {
  const vendorsResult = await c.env.DB.prepare(
    `SELECT v.*, u.name as owner_name, u.email as owner_email,
            c.name as category_name
     FROM vendors v
     JOIN users u ON v.user_id = u.id
     LEFT JOIN categories c ON v.category_id = c.id
     WHERE v.status = 'approved'
     ORDER BY v.created_at DESC`
  ).all();

  // SEMPRE garantir que route_hash existe - gerar e salvar se não tiver
  const vendors = [];
  for (const vendor of vendorsResult.results || []) {
    // FORÇAR geração de route_hash se não existir
    if (!vendor.route_hash && vendor.id) {
      const routeHash = generateRouteHash(vendor.id, 'vendor', c.env.JWT_SECRET);
      vendor.route_hash = routeHash;
      // SEMPRE SALVAR NO BANCO
      try {
        await c.env.DB.prepare('UPDATE vendors SET route_hash = ? WHERE id = ?').bind(routeHash, vendor.id).run();
      } catch (e) {
        // Ignorar erro
      }
    }
    // GARANTIR que route_hash existe antes de adicionar
    if (!vendor.route_hash) {
      vendor.route_hash = generateRouteHash(vendor.id, 'vendor', c.env.JWT_SECRET);
    }
    vendors.push(vendor);
  }

  return c.json({
    success: true,
    data: { vendors: vendors }
  });
});

app.get('/api/vendors/:id', async (c) => {
  const id = c.req.param('id');

  // Decodificar ID da URL (pode ser route_hash criptografado)
  const decodedId = decodeURIComponent(id);
  
  // Se for um hash (20-24 caracteres com números, letras e símbolos), é route_hash, não ID
  const isHash = /^[a-zA-Z0-9!@#$%&*+\-=?_]{20,24}$/.test(id);
  
  let vendorResult = null;
  
  // Se for hash, buscar direto por route_hash
  if (isHash) {
    vendorResult = await c.env.DB.prepare(
    `SELECT v.*, u.name as owner_name, u.email as owner_email,
            c.name as category_name, c.slug as category_slug
     FROM vendors v
     JOIN users u ON v.user_id = u.id
     LEFT JOIN categories c ON v.category_id = c.id
       WHERE v.route_hash = ?`
    ).bind(id).first();
  } else {
    // Se não for número longo, tentar buscar pelo ID direto primeiro
    vendorResult = await c.env.DB.prepare(
      `SELECT v.*, u.name as owner_name, u.email as owner_email,
              c.name as category_name, c.slug as category_slug
       FROM vendors v
       JOIN users u ON v.user_id = u.id
       LEFT JOIN categories c ON v.category_id = c.id
       WHERE v.id = ?`
    ).bind(id).first();
    
    // Se não encontrou, buscar por route_hash
    if (!vendorResult) {
      vendorResult = await c.env.DB.prepare(
        `SELECT v.*, u.name as owner_name, u.email as owner_email,
                c.name as category_name, c.slug as category_slug
         FROM vendors v
         JOIN users u ON v.user_id = u.id
         LEFT JOIN categories c ON v.category_id = c.id
         WHERE v.route_hash = ? OR v.route_hash = ?`
      ).bind(id, decodedId).first();
    }
  }

  if (!vendorResult) {
    throw new HTTPException(404, { message: 'Vendor not found' });
  }

  // Adicionar route_hash se não existir E SEMPRE SALVAR NO BANCO
  const vendor = { ...vendorResult };
  if (!vendor.route_hash && vendor.id) {
    const routeHash = generateRouteHash(vendor.id, 'vendor', c.env.JWT_SECRET);
    vendor.route_hash = routeHash;
    // SEMPRE SALVAR NO BANCO
    try {
      await c.env.DB.prepare('UPDATE vendors SET route_hash = ? WHERE id = ?').bind(routeHash, vendor.id).run();
    } catch (e) {
      // Ignorar erro se já existir
    }
  }

  if (!vendor) {
    throw new HTTPException(404, { message: 'Vendor not found' });
  }

  const productCount = await c.env.DB.prepare(
    'SELECT COUNT(*) as count FROM products WHERE vendor_id = ? AND is_active = 1'
  ).bind(vendor.id).first();

  return c.json({
    success: true,
    data: {
      vendor: {
        ...vendor,
        productCount: productCount?.count || 0
      }
    }
  });
});

// Buscar produtos de uma loja
app.get('/api/vendors/:id/products', async (c) => {
  const id = c.req.param('id');
  
  // Decodificar ID da URL (pode ser route_hash criptografado)
  const decodedId = decodeURIComponent(id);
  
  // Se for um hash (20-24 caracteres com números, letras e símbolos), é route_hash, não ID
  const isHash = /^[a-zA-Z0-9!@#$%&*+\-=?_]{20,24}$/.test(id);
  
  let vendorResult = null;
  
  // Se for hash, buscar direto por route_hash
  if (isHash) {
    vendorResult = await c.env.DB.prepare(
      `SELECT v.* FROM vendors v
       WHERE v.route_hash = ?`
    ).bind(id).first();
  } else {
    // Se não for número longo, tentar buscar pelo ID direto primeiro
    vendorResult = await c.env.DB.prepare(
      `SELECT v.* FROM vendors v
       WHERE v.id = ? OR v.route_hash = ? OR v.route_hash = ?`
    ).bind(id, id, decodedId).first();
  }

  if (!vendorResult) {
    throw new HTTPException(404, { message: 'Vendor not found' });
  }

  // Buscar produtos do vendedor usando o ID real do vendedor encontrado
  const vendorId = vendorResult.id;
  const productsResult = await c.env.DB.prepare(
    `SELECT p.*, p.route_hash, v.store_name, v.id as vendor_id, v.route_hash as vendor_route_hash, c.name as category_name
     FROM products p
     JOIN vendors v ON p.vendor_id = v.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.vendor_id = ? AND p.is_active = 1
     ORDER BY p.is_featured DESC, p.created_at DESC`
  ).bind(vendorId).all();

  // SEMPRE garantir que route_hash existe - gerar e salvar se não tiver
  const products = [];
  for (const product of productsResult.results || []) {
    // FORÇAR geração de route_hash se não existir
    if (!product.route_hash && product.id) {
      const routeHash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
      product.route_hash = routeHash;
      // SEMPRE SALVAR NO BANCO
      try {
        await c.env.DB.prepare('UPDATE products SET route_hash = ? WHERE id = ?').bind(routeHash, product.id).run();
      } catch (e) {
        // Ignorar erro
      }
    }
    // FORÇAR geração de vendor_route_hash se não existir
    if (!product.vendor_route_hash && product.vendor_id) {
      product.vendor_route_hash = generateRouteHash(product.vendor_id, 'vendor', c.env.JWT_SECRET);
    }
    // GARANTIR que route_hash existe antes de adicionar
    if (!product.route_hash) {
      product.route_hash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
    }
    products.push(product);
  }

  return c.json({
    success: true,
    data: { products }
  });
});

// ========== USERS/ADDRESSES ROUTES ==========
app.post('/api/users/addresses', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { label, street, number, complement, neighborhood, city, state, zip_code, latitude, longitude, is_default } = body;

    if (!street || !number || !neighborhood || !city || !state || !zip_code) {
      throw new HTTPException(400, { message: 'Missing required address fields' });
    }

    const addressId = generateUUID();

    // If this is default, unset other defaults
    if (is_default) {
      await c.env.DB.prepare(
        'UPDATE addresses SET is_default = 0 WHERE user_id = ?'
      ).bind(user.userId).run();
    }

    await c.env.DB.prepare(
      `INSERT INTO addresses (id, user_id, label, street, number, complement, neighborhood, city, state, zip_code, latitude, longitude, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      addressId,
      user.userId,
      label || null,
      street,
      number,
      complement || null,
      neighborhood,
      city,
      state,
      zip_code,
      latitude || null,
      longitude || null,
      is_default ? 1 : 0
    ).run();

    const address = await c.env.DB.prepare(
      'SELECT * FROM addresses WHERE id = ?'
    ).bind(addressId).first();

    return c.json({
      success: true,
      message: 'Address created successfully',
      data: { address }
    }, 201);
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error creating address' });
  }
});

app.get('/api/users/addresses', authenticateToken, async (c) => {
  const user = c.get('user');

  const addresses = await c.env.DB.prepare(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC'
  ).bind(user.userId).all();

  return c.json({
    success: true,
    data: { addresses: addresses.results || [] }
  });
});

app.put('/api/users/addresses/:id', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');
    const body = await c.req.json();

    // Check ownership
    const existing = await c.env.DB.prepare(
      'SELECT * FROM addresses WHERE id = ? AND user_id = ?'
    ).bind(id, user.userId).first();

    if (!existing) {
      throw new HTTPException(404, { message: 'Address not found' });
    }

    // If setting as default, unset others
    if (body.is_default) {
      await c.env.DB.prepare(
        'UPDATE addresses SET is_default = 0 WHERE user_id = ?'
      ).bind(user.userId).run();
    }

    const { label, street, number, complement, neighborhood, city, state, zip_code, latitude, longitude, is_default } = body;

    await c.env.DB.prepare(
      `UPDATE addresses 
       SET label = ?, street = ?, number = ?, complement = ?, neighborhood = ?, city = ?, state = ?, zip_code = ?, 
           latitude = ?, longitude = ?, is_default = ?, updated_at = strftime('%s', 'now')
       WHERE id = ? AND user_id = ?`
    ).bind(
      label || existing.label,
      street || existing.street,
      number || existing.number,
      complement !== undefined ? complement : existing.complement,
      neighborhood || existing.neighborhood,
      city || existing.city,
      state || existing.state,
      zip_code || existing.zip_code,
      latitude !== undefined ? latitude : existing.latitude,
      longitude !== undefined ? longitude : existing.longitude,
      is_default !== undefined ? (is_default ? 1 : 0) : existing.is_default,
      id,
      user.userId
    ).run();

    const address = await c.env.DB.prepare(
      'SELECT * FROM addresses WHERE id = ?'
    ).bind(id).first();

    return c.json({
      success: true,
      message: 'Address updated successfully',
      data: { address }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error updating address' });
  }
});

app.delete('/api/users/addresses/:id', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');

    const result = await c.env.DB.prepare(
      'DELETE FROM addresses WHERE id = ? AND user_id = ?'
    ).bind(id, user.userId).run();

    if (result.changes === 0) {
      throw new HTTPException(404, { message: 'Address not found' });
    }

    return c.json({
      success: true,
      message: 'Address deleted successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error deleting address' });
  }
});

// ========== USER PROFILE ==========
app.put('/api/users/profile', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { name, phone, username } = body;

    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = formatPhone(phone);
    if (username) {
      // Check if username is available
      const existing = await c.env.DB.prepare(
        'SELECT id FROM users WHERE username = ? AND id != ?'
      ).bind(username, user.userId).first();

      if (existing) {
        throw new HTTPException(400, { message: 'Username already taken' });
      }
      updates.username = username;
    }

    if (Object.keys(updates).length === 0) {
      throw new HTTPException(400, { message: 'No fields to update' });
    }

    const setClause = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates);
    values.push(user.userId);

    await c.env.DB.prepare(
      `UPDATE users SET ${setClause}, updated_at = strftime('%s', 'now') WHERE id = ?`
    ).bind(...values).run();

    const updatedUser = await c.env.DB.prepare(
      'SELECT id, email, phone, name, username, cpf, cnpj, role, email_verified, phone_verified, created_at FROM users WHERE id = ?'
    ).bind(user.userId).first();

    return c.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error updating profile' });
  }
});

// ========== ORDERS ==========
app.post('/api/orders', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { vendor_id, items, delivery_address_id, payment_method, notes } = body;

    if (!vendor_id || !items || !Array.isArray(items) || items.length === 0 || !delivery_address_id) {
      throw new HTTPException(400, { message: 'Missing required fields' });
    }

    // Verify address belongs to user
    const address = await c.env.DB.prepare(
      'SELECT * FROM addresses WHERE id = ? AND user_id = ?'
    ).bind(delivery_address_id, user.userId).first();

    if (!address) {
      throw new HTTPException(400, { message: 'Invalid delivery address' });
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await c.env.DB.prepare(
        'SELECT * FROM products WHERE id = ? AND vendor_id = ? AND is_active = 1'
      ).bind(item.product_id, vendor_id).first();

      if (!product) {
        throw new HTTPException(400, { message: `Product ${item.product_id} not found` });
      }

      if (product.stock < item.quantity) {
        throw new HTTPException(400, { message: `Insufficient stock for ${product.name}` });
      }

      const unitPrice = product.price;
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      orderItems.push({
        product_id: item.product_id,
        product_name: product.name,
        quantity: item.quantity,
        unit_price: unitPrice,
        total_price: totalPrice
      });
    }

    // Get vendor commission rate
    const vendor = await c.env.DB.prepare(
      'SELECT commission_rate FROM vendors WHERE id = ?'
    ).bind(vendor_id).first();

    const commissionRate = vendor?.commission_rate || 3.0;
    const commissionAmount = (subtotal * commissionRate) / 100;
    const shippingFee = 0; // TODO: Calculate shipping
    const taxFee = 0; // TODO: Calculate tax
    const total = subtotal + shippingFee + taxFee;

    // Create order FIRST (before payment processing)
    const orderId = generateUUID();
    const orderNumber = `KOMP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    // Gerar route_hash para o pedido usando a função correta
    const encryptedRouteHash = generateRouteHash(orderId, 'order', c.env.JWT_SECRET);

    // PROCESSAR PAGAMENTO (igual ao iFood)
    let paymentId = null;
    let paymentStatus = 'pending';
    let orderStatus = 'pending';

    if (payment_method && ['pix', 'credit_card', 'debit_card', 'boleto'].includes(payment_method)) {
      try {
        // Inicializar Asaas Service
        const asaasApiKey = c.env.ASAAS_API_KEY;
        if (!asaasApiKey) {
          throw new HTTPException(500, { message: 'API Asaas não configurada' });
        }

        const asaas = new AsaasService(asaasApiKey, c.env.ENVIRONMENT === 'production' ? 'production' : 'sandbox');

        // Buscar dados do usuário
        const userData = await c.env.DB.prepare(
          'SELECT * FROM users WHERE id = ?'
        ).bind(user.userId).first();

        // Criar ou buscar cliente na Asaas
        const customerResult = await asaas.createOrGetCustomer({
          name: userData.name,
          email: userData.email,
          cpfCnpj: userData.cpf || userData.cnpj,
          phone: userData.phone
        });

        if (!customerResult.success) {
          throw new HTTPException(400, { message: `Erro ao processar cliente: ${customerResult.error}` });
        }

        const asaasCustomer = customerResult.customer;

        // Processar pagamento conforme método
        let paymentResult;

        if (payment_method === 'pix') {
          paymentResult = await asaas.createPixCharge({
            value: total,
            description: `Pedido KOMPRAI #${orderNumber}`,
            customer: asaasCustomer,
            externalReference: `komprai-order-${orderId}`
          });
        } else if (payment_method === 'boleto') {
          paymentResult = await asaas.createBoletoCharge({
            value: total,
            description: `Pedido KOMPRAI #${orderNumber}`,
            customer: asaasCustomer,
            externalReference: `komprai-order-${orderId}`
          });
        } else if (payment_method === 'credit_card' || payment_method === 'debit_card') {
          // Para cartão, precisamos dos dados do cartão no body
          const { creditCard, creditCardHolderInfo, installmentCount } = body;
          
          if (!creditCard || !creditCardHolderInfo) {
            throw new HTTPException(400, { message: 'Dados do cartão são obrigatórios' });
          }

          paymentResult = await asaas.createCreditCardCharge({
            value: total,
            description: `Pedido KOMPRAI #${orderNumber}`,
            customer: asaasCustomer,
            creditCard,
            creditCardHolderInfo,
            installmentCount: installmentCount || 1,
            externalReference: `komprai-order-${orderId}`
          });
        }

        if (paymentResult && paymentResult.success) {
          paymentId = paymentResult.paymentId;
          
          // Se for PIX, status fica pending até confirmação
          // Se for cartão e aprovado, status já fica paid
          if (payment_method === 'credit_card' || payment_method === 'debit_card') {
            if (paymentResult.status === 'CONFIRMED' || paymentResult.status === 'RECEIVED') {
              paymentStatus = 'paid';
              orderStatus = 'confirmed';
            } else {
              paymentStatus = 'pending';
            }
          } else {
            // PIX ou Boleto: aguardar confirmação via webhook
            paymentStatus = 'pending';
          }
        } else {
          throw new HTTPException(400, { message: `Erro ao processar pagamento: ${paymentResult?.error || 'Erro desconhecido'}` });
        }
      } catch (paymentError) {
        console.error('Erro ao processar pagamento:', paymentError);
        // Se falhar o pagamento, ainda criar o pedido mas com status failed
        paymentStatus = 'failed';
        orderStatus = 'cancelled';
      }
    }

    // Criar pedido no banco com payment_id
    await c.env.DB.prepare(
      `INSERT INTO orders (id, route_hash, customer_id, vendor_id, order_number, status, subtotal, shipping_fee, tax_fee, commission_amount, total, payment_method, payment_status, payment_provider_id, delivery_address_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      orderId,
      encryptedRouteHash,
      user.userId,
      vendor_id,
      orderNumber,
      orderStatus,
      subtotal,
      shippingFee,
      taxFee,
      commissionAmount,
      total,
      payment_method || null,
      paymentStatus,
      paymentId,
      delivery_address_id,
      notes || null
    ).run();

    // Create order items
    for (const item of orderItems) {
      const itemId = generateUUID();
      await c.env.DB.prepare(
        `INSERT INTO order_items (id, order_id, product_id, product_name, quantity, unit_price, total_price)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        itemId,
        orderId,
        item.product_id,
        item.product_name,
        item.quantity,
        item.unit_price,
        item.total_price
      ).run();

      // Update product stock
      await c.env.DB.prepare(
        'UPDATE products SET stock = stock - ? WHERE id = ?'
      ).bind(item.quantity, item.product_id).run();
    }

    // Clear cart for this vendor
    await c.env.DB.prepare(
      'DELETE FROM cart WHERE user_id = ? AND vendor_id = ?'
    ).bind(user.userId, vendor_id).run();

    const orderResult = await c.env.DB.prepare(
      `SELECT o.*, v.store_name, v.id as vendor_id
       FROM orders o
       JOIN vendors v ON o.vendor_id = v.id
       WHERE o.id = ?`
    ).bind(orderId).first();

    const orderItemsData = await c.env.DB.prepare(
      'SELECT * FROM order_items WHERE order_id = ?'
    ).bind(orderId).all();

    // Garantir que tenha route_hash
    const order = { ...orderResult };
    if (!order.route_hash && order.id) {
      order.route_hash = generateRouteHash(order.id, 'order', c.env.JWT_SECRET);
    }

    // Preparar resposta com informações de pagamento (igual ao iFood)
    const responseData = {
        order: {
          ...order,
          items: orderItemsData.results || []
        }
    };

    // Se for PIX, incluir QR Code na resposta
    if (payment_method === 'pix' && paymentResult && paymentResult.success) {
      responseData.payment = {
        method: 'pix',
        qrCode: paymentResult.qrCode,
        qrCodeText: paymentResult.qrCodeText,
        expiresAt: paymentResult.expiresAt,
        invoiceUrl: paymentResult.invoiceUrl
      };
    }

    // Se for boleto, incluir dados do boleto
    if (payment_method === 'boleto' && paymentResult && paymentResult.success) {
      responseData.payment = {
        method: 'boleto',
        barcode: paymentResult.barcode,
        bankSlipUrl: paymentResult.bankSlipUrl,
        invoiceUrl: paymentResult.invoiceUrl,
        dueDate: paymentResult.dueDate
      };
    }

    // Se for cartão e aprovado, incluir confirmação
    if ((payment_method === 'credit_card' || payment_method === 'debit_card') && paymentResult && paymentResult.success && paymentStatus === 'paid') {
      responseData.payment = {
        method: payment_method,
        status: 'paid',
        invoiceUrl: paymentResult.invoiceUrl,
        installmentCount: paymentResult.installmentCount
      };
    }

    return c.json({
      success: true,
      message: 'Order created successfully',
      data: responseData
    }, 201);
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: error.message || 'Error creating order' });
  }
});

app.get('/api/users/orders', authenticateToken, async (c) => {
  const user = c.get('user');

  const ordersResult = await c.env.DB.prepare(
    `SELECT o.*, v.store_name, v.id as vendor_id,
            d.id as delivery_person_id,
            u_delivery.name as delivery_person_name
     FROM orders o
     JOIN vendors v ON o.vendor_id = v.id
     LEFT JOIN delivery_people d ON o.delivery_person_id = d.id
     LEFT JOIN users u_delivery ON d.user_id = u_delivery.id
     WHERE o.customer_id = ?
     ORDER BY o.created_at DESC`
  ).bind(user.userId).all();

  // Garantir que todos os pedidos tenham route_hash
  const orders = (ordersResult.results || []).map(order => {
    if (!order.route_hash && order.id) {
      order.route_hash = generateRouteHash(order.id, 'order', c.env.JWT_SECRET);
    }
    return order;
  });

  return c.json({
    success: true,
    data: { orders: orders }
  });
});

app.get('/api/users/orders/:id', authenticateToken, async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  // Decodificar ID da URL (pode ser route_hash criptografado)
  const decodedId = decodeURIComponent(id);
  
  // Se for um hash (20-24 caracteres com números, letras e símbolos), é route_hash, não ID
  const isHash = /^[a-zA-Z0-9!@#$%&*+\-=?_]{20,24}$/.test(id);
  
  let orderResult = null;
  
  // Se for hash, buscar direto por route_hash
  if (isHash) {
    orderResult = await c.env.DB.prepare(
      `SELECT o.*, v.store_name, v.id as vendor_id, dp.name as delivery_person_name, dp.phone as delivery_person_phone
     FROM orders o
     JOIN vendors v ON o.vendor_id = v.id
       LEFT JOIN delivery_people dp ON o.delivery_person_id = dp.id
       WHERE o.route_hash = ? AND o.customer_id = ?`
    ).bind(id, user.userId).first();
  } else {
    // Se não for número longo, tentar buscar pelo ID direto primeiro
    orderResult = await c.env.DB.prepare(
      `SELECT o.*, v.store_name, v.id as vendor_id, dp.name as delivery_person_name, dp.phone as delivery_person_phone
       FROM orders o
       JOIN vendors v ON o.vendor_id = v.id
       LEFT JOIN delivery_people dp ON o.delivery_person_id = dp.id
       WHERE (o.id = ? OR o.route_hash = ? OR o.route_hash = ?) AND o.customer_id = ?`
    ).bind(id, id, decodedId, user.userId).first();
  }

  if (!orderResult) {
    throw new HTTPException(404, { message: 'Order not found' });
  }

  // Adicionar route_hash se não existir
  const order = { ...orderResult };
  if (!order.route_hash && order.id) {
    order.route_hash = generateRouteHash(order.id, 'order', c.env.JWT_SECRET);
  }

  if (!order) {
    throw new HTTPException(404, { message: 'Order not found' });
  }

  const items = await c.env.DB.prepare(
    'SELECT * FROM order_items WHERE order_id = ?'
  ).bind(order.id).all();

  const address = await c.env.DB.prepare(
    'SELECT * FROM addresses WHERE id = ?'
  ).bind(order.delivery_address_id).first();

  // Get delivery person info if assigned
  let deliveryPerson = null;
  if (order.delivery_person_id) {
    deliveryPerson = await c.env.DB.prepare(
      `SELECT d.id, d.status, d.vehicle_type, u.name as delivery_name, u.phone as delivery_phone
       FROM delivery_people d
       JOIN users u ON d.user_id = u.id
       WHERE d.id = ?`
    ).bind(order.delivery_person_id).first();
  }

  return c.json({
    success: true,
    data: {
      order: {
        ...order,
        items: items.results || [],
        address,
        delivery_person: deliveryPerson
      }
    }
  });
});

// ========== CART ==========
app.get('/api/cart', authenticateToken, async (c) => {
  const user = c.get('user');

  const cartItems = await c.env.DB.prepare(
    `SELECT c.*, p.name, p.price, p.images, p.stock, v.store_name, v.id as vendor_id
     FROM cart c
     JOIN products p ON c.product_id = p.id
     JOIN vendors v ON p.vendor_id = v.id
     WHERE c.user_id = ?
     ORDER BY c.created_at DESC`
  ).bind(user.userId).all();

  return c.json({
    success: true,
    data: { items: cartItems.results || [] }
  });
});

app.post('/api/cart', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { product_id, quantity = 1 } = body;

    if (!product_id) {
      throw new HTTPException(400, { message: 'Product ID is required' });
    }

    // Get product and vendor
    const product = await c.env.DB.prepare(
      `SELECT p.*, v.id as vendor_id FROM products p
       JOIN vendors v ON p.vendor_id = v.id
       WHERE p.id = ? AND p.is_active = 1`
    ).bind(product_id).first();

    if (!product) {
      throw new HTTPException(404, { message: 'Product not found' });
    }

    // Check if item already in cart
    const existing = await c.env.DB.prepare(
      'SELECT * FROM cart WHERE user_id = ? AND product_id = ?'
    ).bind(user.userId, product_id).first();

    if (existing) {
      // Update quantity
      await c.env.DB.prepare(
        'UPDATE cart SET quantity = quantity + ?, updated_at = strftime("%s", "now") WHERE id = ?'
      ).bind(quantity, existing.id).run();
    } else {
      // Add new item
      const cartId = generateUUID();
      await c.env.DB.prepare(
        `INSERT INTO cart (id, user_id, vendor_id, product_id, quantity)
         VALUES (?, ?, ?, ?, ?)`
      ).bind(cartId, user.userId, product.vendor_id, product_id, quantity).run();
    }

    return c.json({
      success: true,
      message: 'Item added to cart'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error adding to cart' });
  }
});

app.put('/api/cart/:id', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');
    const body = await c.req.json();
    const { quantity } = body;

    if (!quantity || quantity < 1) {
      throw new HTTPException(400, { message: 'Invalid quantity' });
    }

    const result = await c.env.DB.prepare(
      'UPDATE cart SET quantity = ?, updated_at = strftime("%s", "now") WHERE id = ? AND user_id = ?'
    ).bind(quantity, id, user.userId).run();

    if (result.changes === 0) {
      throw new HTTPException(404, { message: 'Cart item not found' });
    }

    return c.json({
      success: true,
      message: 'Cart updated successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error updating cart' });
  }
});

app.delete('/api/cart/:id', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');

    const result = await c.env.DB.prepare(
      'DELETE FROM cart WHERE id = ? AND user_id = ?'
    ).bind(id, user.userId).run();

    if (result.changes === 0) {
      throw new HTTPException(404, { message: 'Cart item not found' });
    }

    return c.json({
      success: true,
      message: 'Item removed from cart'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error removing from cart' });
  }
});

app.delete('/api/cart', authenticateToken, async (c) => {
  const user = c.get('user');

  await c.env.DB.prepare(
    'DELETE FROM cart WHERE user_id = ?'
  ).bind(user.userId).run();

  return c.json({
    success: true,
    message: 'Cart cleared'
  });
});

// ========== OTP VERIFICATION ==========
app.post('/api/auth/verify-email', async (c) => {
  try {
    const body = await c.req.json();
    const { user_id, otp } = body;

    if (!user_id || !otp) {
      throw new HTTPException(400, { message: 'User ID and OTP are required' });
    }

    const otpRecord = await c.env.DB.prepare(
      'SELECT * FROM otp_store WHERE user_id = ? AND type = "email" AND otp = ? AND expires_at > ? ORDER BY created_at DESC LIMIT 1'
    ).bind(user_id, otp, Date.now()).first();

    if (!otpRecord) {
      throw new HTTPException(400, { message: 'Invalid or expired OTP' });
    }

    // Mark email as verified
    await c.env.DB.prepare(
      'UPDATE users SET email_verified = 1 WHERE id = ?'
    ).bind(user_id).run();

    // Delete used OTP
    await c.env.DB.prepare(
      'DELETE FROM otp_store WHERE user_id = ? AND type = "email" AND otp = ?'
    ).bind(user_id, otp).run();

    return c.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error verifying email' });
  }
});

app.post('/api/auth/verify-phone', async (c) => {
  try {
    const body = await c.req.json();
    const { user_id, otp } = body;

    if (!user_id || !otp) {
      throw new HTTPException(400, { message: 'User ID and OTP are required' });
    }

    const otpRecord = await c.env.DB.prepare(
      'SELECT * FROM otp_store WHERE user_id = ? AND type = "phone" AND otp = ? AND expires_at > ? ORDER BY created_at DESC LIMIT 1'
    ).bind(user_id, otp, Date.now()).first();

    if (!otpRecord) {
      throw new HTTPException(400, { message: 'Invalid or expired OTP' });
    }

    // Mark phone as verified
    await c.env.DB.prepare(
      'UPDATE users SET phone_verified = 1 WHERE id = ?'
    ).bind(user_id).run();

    // Delete used OTP
    await c.env.DB.prepare(
      'DELETE FROM otp_store WHERE user_id = ? AND type = "phone" AND otp = ?'
    ).bind(user_id, otp).run();

    return c.json({
      success: true,
      message: 'Phone verified successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error verifying phone' });
  }
});

app.post('/api/auth/resend-otp', async (c) => {
  try {
    const body = await c.req.json();
    const { user_id, type } = body; // type: 'email' or 'phone'

    if (!user_id || !type || !['email', 'phone'].includes(type)) {
      throw new HTTPException(400, { message: 'Invalid request' });
    }

    const user = await c.env.DB.prepare(
      'SELECT * FROM users WHERE id = ?'
    ).bind(user_id).first();

    if (!user) {
      throw new HTTPException(404, { message: 'User not found' });
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP
    await c.env.DB.prepare(
      'INSERT INTO otp_store (id, user_id, type, otp, expires_at) VALUES (?, ?, ?, ?, ?)'
    ).bind(generateUUID(), user_id, type, otp, Date.now() + 10 * 60 * 1000).run();

    // TODO: Send OTP via email/SMS

    return c.json({
      success: true,
      message: `OTP sent to ${type}`,
      data: { otp } // Remove in production, only for testing
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error sending OTP' });
  }
});

// ========== REFRESH TOKEN ==========
app.post('/api/auth/refresh', async (c) => {
  try {
    const body = await c.req.json();
    const { refreshToken } = body;

    if (!refreshToken) {
      throw new HTTPException(400, { message: 'Refresh token required' });
    }

    const payload = await jwt.verify(refreshToken, c.env.JWT_REFRESH_SECRET);

    // Get user
    const user = await c.env.DB.prepare(
      'SELECT * FROM users WHERE id = ? AND is_active = 1'
    ).bind(payload.userId).first();

    if (!user) {
      throw new HTTPException(401, { message: 'User not found' });
    }

    // Generate new access token
    const accessToken = await signJWT(
      { userId: user.id, email: user.email, role: user.role },
      c.env.JWT_SECRET,
      '15m'
    );

    return c.json({
      success: true,
      data: { accessToken }
    });
  } catch (error) {
    throw new HTTPException(401, { message: 'Invalid refresh token' });
  }
});

// ============================================
// ASAAS SERVICE (INLINE)
// ============================================
async function parseResponseSafe(response) {
  try {
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch (e) {
      return text;
    }
  } catch (err) {
    return null;
  }
}

class AsaasService {
  constructor(apiKey, env = 'production') {
    this.apiKey = apiKey;
    this.baseUrl = env === 'production' 
      ? 'https://api.asaas.com/v3'
      : 'https://sandbox.asaas.com/v3';
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'access_token': this.apiKey,
      'User-Agent': 'KOMPRAI/1.0',
      'Accept': 'application/json'
    };
  }

  async createPixCharge({ value, description, customer, externalReference }) {
    try {
      console.log('💳 [ASAAS] Criando cobrança PIX:', { value, customer });

      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: this.defaultHeaders,
        body: JSON.stringify({
          customer: customer.id,
          billingType: 'PIX',
          value: value,
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +1 dia
          description: description,
          externalReference: externalReference || `komprai-${Date.now()}`
        })
      });

      if (!response.ok) {
        const parsed = await response.json().catch(() => ({ errors: [{ description: 'Erro desconhecido' }] }));
        const errorMsg = parsed?.errors?.[0]?.description || JSON.stringify(parsed);
        console.error('❌ [ASAAS] Erro ao criar cobrança PIX:', errorMsg);
        throw new Error(errorMsg || 'Erro ao criar cobrança PIX');
      }

      const payment = await response.json();

      // Buscar QR Code
      const qrCodeResponse = await fetch(`${this.baseUrl}/payments/${payment.id}/pixQrCode`, {
        headers: this.defaultHeaders
      });

      const qrCodeData = await qrCodeResponse.json().catch(() => ({}));

      console.log('✅ [ASAAS] Cobrança PIX criada com sucesso');

      return {
        success: true,
        paymentId: payment.id,
        invoiceUrl: payment.invoiceUrl,
        qrCode: qrCodeData.encodedImage || qrCodeData.payload,
        qrCodeText: qrCodeData.payload || qrCodeData.pixQrCode,
        expiresAt: payment.dueDate,
        value: payment.value
      };
    } catch (error) {
      console.error('❌ [ASAAS] Erro:', error);
      return { success: false, error: error.message };
    }
  }

  async createBoletoCharge({ value, description, customer, dueDate, externalReference }) {
    try {
      console.log('💳 [ASAAS] Criando boleto:', { value, customer });

      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: this.defaultHeaders,
        body: JSON.stringify({
          customer: customer.id,
          billingType: 'BOLETO',
          value: value,
          dueDate: dueDate || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +3 dias
          description: description,
          externalReference: externalReference || `komprai-${Date.now()}`
        })
      });

      if (!response.ok) {
        const parsed = await response.json().catch(() => ({ errors: [{ description: 'Erro desconhecido' }] }));
        const errorMsg = parsed?.errors?.[0]?.description || JSON.stringify(parsed);
        console.error('❌ [ASAAS] Erro ao criar boleto:', errorMsg);
        throw new Error(errorMsg || 'Erro ao criar boleto');
      }

      const payment = await response.json();

      console.log('✅ [ASAAS] Boleto criado com sucesso');

      return {
        success: true,
        paymentId: payment.id,
        invoiceUrl: payment.invoiceUrl,
        bankSlipUrl: payment.bankSlipUrl,
        barcode: payment.identificationField,
        dueDate: payment.dueDate,
        value: payment.value
      };
    } catch (error) {
      console.error('❌ [ASAAS] Erro:', error);
      return { success: false, error: error.message };
    }
  }

  async createOrGetCustomer({ name, email, cpfCnpj, phone }) {
    try {
      console.log('🔍 [ASAAS] Buscando cliente:', email);
      
      // Verificar se cliente já existe
      const queryParts = [];
      if (email) queryParts.push(`email=${encodeURIComponent(email)}`);
      if (cpfCnpj) queryParts.push(`cpfCnpj=${encodeURIComponent(cpfCnpj.replace(/\D/g, ''))}`);
      const searchUrl = `${this.baseUrl}/customers${queryParts.length ? '?' + queryParts.join('&') : ''}`;

      const searchResponse = await fetch(searchUrl, {
        headers: this.defaultHeaders
      });

      const searchData = await searchResponse.json().catch(() => ({ data: [] }));

      if (searchData && searchData.data && searchData.data.length > 0) {
        console.log('✅ [ASAAS] Cliente já existe:', searchData.data[0].id);
        return { success: true, customer: searchData.data[0] };
      }

      // Criar novo cliente
      const payload = {};
      if (name) payload.name = name;
      if (email) payload.email = email;
      if (cpfCnpj) payload.cpfCnpj = cpfCnpj.replace(/\D/g, '');
      if (phone) payload.phone = phone.replace(/\D/g, '');
      payload.notificationDisabled = false;

      const response = await fetch(`${this.baseUrl}/customers`, {
        method: 'POST',
        headers: this.defaultHeaders,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const parsed = await response.json().catch(() => ({ errors: [{ description: 'Erro desconhecido' }] }));
        const safeMessage = parsed?.errors?.[0]?.description || `Erro desconhecido (status ${response.status})`;
        console.error('❌ [ASAAS] Erro ao criar cliente - Status:', response.status);
        return { success: false, error: safeMessage };
      }

      const customer = await response.json();
      console.log('✅ [ASAAS] Cliente criado:', customer.id);

      return { success: true, customer };
    } catch (error) {
      console.error('❌ [ASAAS] Erro ao criar/buscar cliente:', error);
      return { success: false, error: error.message };
    }
  }

  async createCreditCardCharge({ value, description, customer, creditCard, creditCardHolderInfo, installmentCount = 1, externalReference }) {
    try {
      console.log('💳 [ASAAS] Criando cobrança com cartão:', { value, customer, installmentCount });

      const payload = {
        customer: customer.id,
        billingType: 'CREDIT_CARD',
        value: value,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +7 dias
        description: description,
        externalReference: externalReference || `komprai-${Date.now()}`,
        creditCard: {
          holderName: creditCard.holderName,
          number: creditCard.number,
          expiryMonth: creditCard.expiryMonth,
          expiryYear: creditCard.expiryYear,
          ccv: creditCard.ccv
        },
        creditCardHolderInfo: {
          name: creditCardHolderInfo.name,
          email: creditCardHolderInfo.email,
          cpfCnpj: creditCardHolderInfo.cpfCnpj,
          postalCode: creditCardHolderInfo.postalCode,
          addressNumber: creditCardHolderInfo.addressNumber,
          phone: creditCardHolderInfo.phone
        }
      };

      if (installmentCount > 1) {
        payload.installmentCount = installmentCount;
        payload.installmentValue = (value / installmentCount).toFixed(2);
      }

      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: this.defaultHeaders,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const parsed = await response.json().catch(() => ({ errors: [{ description: 'Erro desconhecido' }] }));
        const errorMsg = parsed?.errors?.[0]?.description || JSON.stringify(parsed);
        console.error('❌ [ASAAS] Erro ao criar cobrança com cartão:', errorMsg);
        throw new Error(errorMsg || 'Erro ao processar cartão');
      }

      const payment = await response.json();

      console.log('✅ [ASAAS] Cobrança com cartão criada com sucesso');

      return {
        success: true,
        paymentId: payment.id,
        status: payment.status,
        invoiceUrl: payment.invoiceUrl,
        value: payment.value,
        installmentCount: payment.installmentCount
      };
    } catch (error) {
      console.error('❌ [ASAAS] Erro:', error);
      return { success: false, error: error.message };
    }
  }

  async getPaymentStatus(paymentId) {
    try {
      const response = await fetch(`${this.baseUrl}/payments/${paymentId}`, {
        headers: this.defaultHeaders
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar status do pagamento');
      }

      const payment = await response.json();
      return {
        success: true,
        status: payment.status,
        payment: payment
      };
    } catch (error) {
      console.error('❌ [ASAAS] Erro ao buscar status:', error);
      return { success: false, error: error.message };
    }
  }
}

// ========== VENDOR SUBSCRIPTION & PAYMENTS ==========

// Criar checkout de pagamento para plano de vendedor
app.post('/api/vendor/subscribe', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { paymentMethod } = body; // 'pix', 'boleto', 'credit_card', 'debit_card'

    if (!paymentMethod || !['pix', 'boleto', 'credit_card', 'debit_card'].includes(paymentMethod)) {
      throw new HTTPException(400, { message: 'Método de pagamento inválido' });
    }

    // Verificar se usuário já é vendedor
    const vendor = await c.env.DB.prepare(
      'SELECT * FROM vendors WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!vendor) {
      throw new HTTPException(400, { message: 'Você precisa estar cadastrado como vendedor primeiro' });
    }

    // Verificar se já tem assinatura ativa
    const activeSubscription = await c.env.DB.prepare(
      'SELECT * FROM vendor_subscriptions WHERE vendor_id = ? AND status = "active" AND expiry_date > datetime("now")'
    ).bind(vendor.id).first();

    if (activeSubscription) {
      throw new HTTPException(400, { message: 'Você já possui uma assinatura ativa' });
    }

    // Valor da assinatura: R$ 30,00
    const subscriptionAmount = 30.0;

    // Inicializar Asaas Service
    const asaasApiKey = c.env.ASAAS_API_KEY;
    if (!asaasApiKey) {
      throw new HTTPException(500, { message: 'API Asaas não configurada' });
    }

    const asaas = new AsaasService(asaasApiKey, c.env.ENVIRONMENT === 'production' ? 'production' : 'sandbox');

    // Buscar ou criar cliente na Asaas
    const userData = await c.env.DB.prepare(
      'SELECT * FROM users WHERE id = ?'
    ).bind(user.userId).first();

    const customerResult = await asaas.createOrGetCustomer({
      name: vendor.store_name || userData.name,
      email: userData.email,
      cpfCnpj: vendor.cnpj || userData.cpf,
      phone: userData.phone
    });

    if (!customerResult.success) {
      throw new HTTPException(400, { message: `Erro ao processar cliente: ${customerResult.error}` });
    }

    const asaasCustomer = customerResult.customer;

    // Criar pagamento na Asaas conforme método escolhido
    let paymentResult;

    if (paymentMethod === 'pix') {
      paymentResult = await asaas.createPixCharge({
        value: subscriptionAmount,
        description: `Assinatura KOMPRAI - Plano Anunciante - ${vendor.store_name}`,
        customer: asaasCustomer
      });
    } else if (paymentMethod === 'boleto') {
      paymentResult = await asaas.createBoletoCharge({
        value: subscriptionAmount,
        description: `Assinatura KOMPRAI - Plano Anunciante - ${vendor.store_name}`,
        customer: asaasCustomer
      });
    } else {
      // Para cartão de crédito/débito, precisamos dos dados do cartão no body
      const { creditCard, creditCardHolderInfo, installmentCount } = body;
      
      if (!creditCard || !creditCardHolderInfo) {
        throw new HTTPException(400, { message: 'Dados do cartão são obrigatórios' });
      }

      paymentResult = await asaas.createCreditCardCharge({
        value: subscriptionAmount,
        description: `Assinatura KOMPRAI - Plano Anunciante - ${vendor.store_name}`,
        customer: asaasCustomer,
        creditCard,
        creditCardHolderInfo,
        installmentCount: installmentCount || 1
      });
    }

    if (!paymentResult.success) {
      throw new HTTPException(400, { message: `Erro ao criar pagamento: ${paymentResult.error}` });
    }

    // Criar registro de assinatura no banco
    const subscriptionId = generateUUID();
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + 1); // +1 mês

    await c.env.DB.prepare(
      `INSERT INTO vendor_subscriptions 
       (id, vendor_id, plan_name, plan_price, commission_rate, payment_id, payment_method, status, expiry_date, created_at)
       VALUES (?, ?, 'Plano Anunciante', ?, 3.0, ?, ?, 'pending', ?, datetime('now'))`
    ).bind(
      subscriptionId,
      vendor.id,
      subscriptionAmount,
      paymentResult.paymentId,
      paymentMethod,
      expiryDate.toISOString().split('T')[0]
    ).run();

    return c.json({
      success: true,
      message: 'Checkout criado com sucesso',
      data: {
        subscriptionId,
        payment: paymentResult,
        paymentMethod
      }
    }, 201);
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: error.message || 'Erro ao criar checkout' });
  }
});

// Verificar status do pagamento
app.get('/api/vendor/subscription/status', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    const vendor = await c.env.DB.prepare(
      'SELECT * FROM vendors WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!vendor) {
      throw new HTTPException(404, { message: 'Vendedor não encontrado' });
    }

    const subscription = await c.env.DB.prepare(
      'SELECT * FROM vendor_subscriptions WHERE vendor_id = ? ORDER BY created_at DESC LIMIT 1'
    ).bind(vendor.id).first();

    if (!subscription) {
      return c.json({
        success: true,
        data: { hasSubscription: false }
      });
    }

    // Buscar status atual na Asaas
    const asaasApiKey = c.env.ASAAS_API_KEY;
    if (subscription.payment_id && asaasApiKey) {
      const asaas = new AsaasService(asaasApiKey, c.env.ENVIRONMENT === 'production' ? 'production' : 'sandbox');
      const paymentStatus = await asaas.getPaymentStatus(subscription.payment_id);

      // Atualizar status se mudou
      if (paymentStatus.success && paymentStatus.status !== subscription.status) {
        if (paymentStatus.status === 'CONFIRMED' || paymentStatus.status === 'RECEIVED') {
          await c.env.DB.prepare(
            `UPDATE vendor_subscriptions SET status = 'active' WHERE id = ?`
          ).bind(subscription.id).run();
          subscription.status = 'active';
        }
      }
    }

    return c.json({
      success: true,
      data: {
        subscription: {
          ...subscription,
          hasSubscription: true,
          isActive: subscription.status === 'active' && new Date(subscription.expiry_date) > new Date()
        }
      }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Erro ao verificar status' });
  }
});

// ========== WEBHOOK ASAAS ==========
// Webhook para receber notificações de pagamento da Asaas
app.post('/api/webhook/asaas', async (c) => {
  try {
    // Verificar se é uma requisição válida da Asaas
    // A Asaas envia o token no header 'asaas-access-token' ou no body
    const token = c.req.header('asaas-access-token') || c.req.header('Asaas-Access-Token');
    const expectedToken = c.env.ASAAS_WEBHOOK_TOKEN;
    
    // Se tiver token configurado, validar
    if (expectedToken && token !== expectedToken) {
      console.error('❌ [WEBHOOK] Token inválido');
      throw new HTTPException(401, { message: 'Token inválido' });
    }

    const body = await c.req.json();
    const { event, payment } = body;

    console.log('🔔 [WEBHOOK ASAAS] Evento recebido:', event, payment?.id);

    if (!event || !payment) {
      return c.json({ success: false, message: 'Dados inválidos' }, 400);
    }

    // Processar diferentes tipos de eventos
    switch (event) {
      case 'PAYMENT_CONFIRMED':
      case 'PAYMENT_RECEIVED':
      case 'PAYMENT_APPROVED':
        // Pagamento confirmado - ativar assinatura
        if (payment.externalReference && payment.externalReference.startsWith('komprai-')) {
          // Buscar assinatura pelo payment_id
          const subscription = await c.env.DB.prepare(
            'SELECT * FROM vendor_subscriptions WHERE payment_id = ?'
          ).bind(payment.id).first();

          if (subscription) {
            // Atualizar status da assinatura
            await c.env.DB.prepare(
              `UPDATE vendor_subscriptions 
               SET status = 'active', 
                   updated_at = strftime('%s', 'now')
               WHERE id = ?`
            ).bind(subscription.id).run();

            console.log('✅ [WEBHOOK] Assinatura ativada:', subscription.id);
          }

          // Atualizar status do pedido se for um pedido
          // Buscar por payment_id OU externalReference
          let order = await c.env.DB.prepare(
            'SELECT * FROM orders WHERE payment_provider_id = ?'
          ).bind(payment.id).first();

          // Se não encontrou por payment_id, tentar por externalReference
          if (!order && payment.externalReference && payment.externalReference.startsWith('komprai-order-')) {
            const orderId = payment.externalReference.replace('komprai-order-', '');
            order = await c.env.DB.prepare(
              'SELECT * FROM orders WHERE id = ?'
            ).bind(orderId).first();
          }

          if (order) {
            await c.env.DB.prepare(
              `UPDATE orders 
               SET payment_status = 'paid', 
                   status = 'confirmed',
                   payment_provider_id = ?,
                   updated_at = strftime('%s', 'now')
               WHERE id = ?`
            ).bind(payment.id, order.id).run();

            console.log('✅ [WEBHOOK] Pedido confirmado:', order.id);
          }
        }
        break;

      case 'PAYMENT_REFUSED':
      case 'PAYMENT_DELETED':
      case 'PAYMENT_CANCELLED':
        // Pagamento recusado/cancelado
        const cancelledSubscription = await c.env.DB.prepare(
          'SELECT * FROM vendor_subscriptions WHERE payment_id = ?'
        ).bind(payment.id).first();

        if (cancelledSubscription) {
          await c.env.DB.prepare(
            `UPDATE vendor_subscriptions 
             SET status = 'cancelled', 
                 updated_at = strftime('%s', 'now')
             WHERE id = ?`
          ).bind(cancelledSubscription.id).run();

          console.log('⚠️ [WEBHOOK] Assinatura cancelada:', cancelledSubscription.id);
        }

        // Buscar pedido por payment_id OU externalReference
        let cancelledOrder = await c.env.DB.prepare(
          'SELECT * FROM orders WHERE payment_provider_id = ?'
        ).bind(payment.id).first();

        // Se não encontrou por payment_id, tentar por externalReference
        if (!cancelledOrder && payment.externalReference && payment.externalReference.startsWith('komprai-order-')) {
          const orderId = payment.externalReference.replace('komprai-order-', '');
          cancelledOrder = await c.env.DB.prepare(
            'SELECT * FROM orders WHERE id = ?'
          ).bind(orderId).first();
        }

        if (cancelledOrder) {
          await c.env.DB.prepare(
            `UPDATE orders 
             SET payment_status = 'failed', 
                 status = 'cancelled',
                 updated_at = strftime('%s', 'now')
             WHERE id = ?`
          ).bind(cancelledOrder.id).run();

          console.log('⚠️ [WEBHOOK] Pedido cancelado:', cancelledOrder.id);
        }
        break;

      case 'PAYMENT_OVERDUE':
        // Pagamento vencido
        const overdueSubscription = await c.env.DB.prepare(
          'SELECT * FROM vendor_subscriptions WHERE payment_id = ?'
        ).bind(payment.id).first();

        if (overdueSubscription) {
          await c.env.DB.prepare(
            `UPDATE vendor_subscriptions 
             SET status = 'overdue', 
                 updated_at = strftime('%s', 'now')
             WHERE id = ?`
          ).bind(overdueSubscription.id).run();

          console.log('⚠️ [WEBHOOK] Assinatura vencida:', overdueSubscription.id);
        }
        break;

      default:
        console.log('ℹ️ [WEBHOOK] Evento não processado:', event);
    }

    return c.json({ 
      success: true, 
      message: 'Webhook processado com sucesso' 
    });
  } catch (error) {
    console.error('❌ [WEBHOOK] Erro ao processar webhook:', error);
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Erro ao processar webhook' });
  }
});

// ========== LOCATION BY IP - MÚLTIPLAS APIs ==========
app.get('/api/location/ip', async (c) => {
  try {
    const clientIP = c.req.header('CF-Connecting-IP') || 
                     c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ||
                     c.req.header('X-Real-IP') ||
                     '8.8.8.8';

    // Tentar TODAS as APIs em paralelo - MÁXIMA COBERTURA
    // Baidu Maps API Key (configurar como secret no Cloudflare)
    const BAIDU_AK = c.env.BAIDU_MAPS_API_KEY || '';
    
    const apis = [
      // APIs de IP Geolocation
      fetch(`http://ip-api.com/json/${clientIP}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,query`).then(r => r.json()).catch(() => null),
      fetch(`https://ipapi.co/${clientIP}/json/`).then(r => r.json()).catch(() => null),
      fetch(`https://ip-api.io/json/${clientIP}`).then(r => r.json()).catch(() => null),
      fetch(`http://ipwhois.app/json/${clientIP}`).then(r => r.json()).catch(() => null),
      fetch(`https://ipinfo.io/${clientIP}/json`).then(r => r.json()).catch(() => null),
      fetch(`https://freegeoip.app/json/${clientIP}`).then(r => r.json()).catch(() => null),
      // Baidu Maps IP Location (se tiver API key configurada)
      ...(BAIDU_AK ? [fetch(`https://api.map.baidu.com/location/ip?ip=${clientIP}&ak=${BAIDU_AK}&coor=bd09ll`).then(r => r.json()).catch(() => null)] : []),
    ];

    const results = await Promise.allSettled(apis);
    let locationData = null;

    // Processar resultados
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        const data = result.value;
        
        // ip-api.com format
        if (data.status === 'success' && data.city) {
          locationData = {
            ip: data.query || clientIP,
            country: data.country || 'Brasil',
            country_code: data.countryCode || 'BR',
            region: data.regionName || '',
            region_code: data.region || '',
            city: data.city || '',
            zip_code: data.zip || null,
            latitude: data.lat || null,
            longitude: data.lon || null,
            timezone: data.timezone || null,
          };
          break;
        }
        
        // Outros formatos (ipapi.co, ip-api.io, ipwhois.app, ipinfo.io, freegeoip)
        if (data.city && !data.error) {
          locationData = {
            ip: clientIP,
            country: data.country_name || data.country || 'Brasil',
            country_code: data.country_code || data.countryCode || 'BR',
            region: data.region || data.regionName || data.state || '',
            region_code: data.region_code || data.region || '',
            city: data.city || '',
            zip_code: data.postal || data.zip || data.postal_code || null,
            latitude: data.latitude || data.lat || null,
            longitude: data.longitude || data.lon || null,
            timezone: data.timezone || null,
          };
          if (locationData.city) break;
        }
        
        // ipinfo.io format
        if (data.loc && data.city) {
          const [lat, lon] = data.loc.split(',');
          locationData = {
            ip: clientIP,
            country: 'Brasil',
            country_code: data.country || 'BR',
            region: data.region || '',
            region_code: data.region || '',
            city: data.city || '',
            zip_code: data.postal || null,
            latitude: lat ? parseFloat(lat) : null,
            longitude: lon ? parseFloat(lon) : null,
            timezone: data.timezone || null,
          };
          if (locationData.city) break;
        }
        
        // Baidu Maps format
        if (data.content && data.content.address_detail) {
          const addr = data.content.address_detail;
          const point = data.content.point;
          locationData = {
            ip: clientIP,
            country: 'Brasil',
            country_code: 'BR',
            region: addr.province || '',
            region_code: '',
            city: addr.city || addr.district || '',
            zip_code: null,
            latitude: point?.y ? parseFloat(point.y) : null,
            longitude: point?.x ? parseFloat(point.x) : null,
            timezone: null,
          };
          if (locationData.city) break;
        }
      }
    }

    // API 3: Cloudflare headers (último recurso - só se tiver dados)
    if (!locationData || !locationData.city) {
      const cfCountry = c.req.header('CF-IPCountry');
      const cfCity = c.req.header('CF-IPCITY');
      const cfRegion = c.req.header('CF-IPRegion') || '';
      
      // Só usar Cloudflare se tiver cidade
      if (cfCity && cfCity !== '') {
      // Mapear estados brasileiros
      const stateMap = {
        'AC': 'Acre', 'AL': 'Alagoas', 'AP': 'Amapá', 'AM': 'Amazonas',
        'BA': 'Bahia', 'CE': 'Ceará', 'DF': 'Distrito Federal', 'ES': 'Espírito Santo',
        'GO': 'Goiás', 'MA': 'Maranhão', 'MT': 'Mato Grosso', 'MS': 'Mato Grosso do Sul',
        'MG': 'Minas Gerais', 'PA': 'Pará', 'PB': 'Paraíba', 'PR': 'Paraná',
        'PE': 'Pernambuco', 'PI': 'Piauí', 'RJ': 'Rio de Janeiro', 'RN': 'Rio Grande do Norte',
        'RS': 'Rio Grande do Sul', 'RO': 'Rondônia', 'RR': 'Roraima', 'SC': 'Santa Catarina',
        'SP': 'São Paulo', 'SE': 'Sergipe', 'TO': 'Tocantins'
      };

      if (cfCountry === 'BR' && cfCity && cfCity !== '') {
        // Usar mapeamento de estados se disponível
        const stateName = stateMap[cfRegion] || cfRegion || '';
        
        locationData = {
          ip: clientIP,
          country: 'Brasil',
          country_code: 'BR',
          region: stateName,
          region_code: cfRegion || '',
          city: cfCity,
          zip_code: null,
          latitude: null,
          longitude: null,
          timezone: 'America/Sao_Paulo',
        };
      }
      }
    }

    // GARANTIR QUE SEMPRE TENHA CIDADE - Fallback crítico
    if (!locationData || !locationData.city || locationData.city === '') {
      // Se não conseguiu detectar, usar São Paulo como fallback
      locationData = {
        ip: clientIP,
        country: 'Brasil',
        country_code: 'BR',
        region: 'São Paulo',
        region_code: 'SP',
        city: 'São Paulo', // SEMPRE ter cidade
        zip_code: null,
        latitude: -23.5505,
        longitude: -46.6333,
        timezone: 'America/Sao_Paulo',
      };
    }
    
    // Garantir que cidade não esteja vazia
    if (!locationData.city || locationData.city.trim() === '') {
      locationData.city = 'São Paulo';
      locationData.region = 'São Paulo';
      locationData.region_code = 'SP';
    }

    return c.json({
      success: true,
      data: locationData
    });
  } catch (error) {
    console.error('Error getting location:', error);
    return c.json({
      success: false,
      message: 'Erro ao obter localização. Por favor, selecione manualmente.',
      data: {
        ip: c.req.header('CF-Connecting-IP') || null,
        country: 'Brasil',
        country_code: 'BR',
        region: '',
        region_code: '',
        city: '',
        zip_code: null,
        latitude: null,
        longitude: null,
        timezone: null,
      }
    }, 200);
  }
});

// ========== DELIVERY PEOPLE ROUTES ==========

// Register delivery person
app.post('/api/delivery/register', async (c) => {
  try {
    const body = await c.req.json();
    const { email, phone, password, name, cpf, cnh_number, cnh_category, vehicle_type, vehicle_plate, vehicle_model } = body;

    if (!email || !phone || !password || !name || !cpf) {
      throw new HTTPException(400, { message: 'Missing required fields' });
    }

    // Check if user already exists
    const existingUser = await c.env.DB.prepare(
      'SELECT id FROM users WHERE email = ? OR phone = ?'
    ).bind(email.toLowerCase().trim(), phone.replace(/\D/g, '')).first();

    if (existingUser) {
      throw new HTTPException(400, { message: 'User already exists' });
    }

    // Check if CPF already registered as delivery
    const existingDelivery = await c.env.DB.prepare(
      'SELECT id FROM delivery_people WHERE cpf = ?'
    ).bind(cpf.replace(/\D/g, '')).first();

    if (existingDelivery) {
      throw new HTTPException(400, { message: 'CPF already registered as delivery person' });
    }

    // Hash password
    const passwordHash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    const passwordHashHex = Array.from(new Uint8Array(passwordHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    const userId = generateUUID();
    const deliveryId = generateUUID();

    // Create user
    await c.env.DB.prepare(
      `INSERT INTO users (id, email, phone, password_hash, name, cpf, role, email_verified, phone_verified)
       VALUES (?, ?, ?, ?, ?, ?, 'delivery', 0, 0)`
    ).bind(
      userId,
      email.toLowerCase().trim(),
      phone.replace(/\D/g, ''),
      passwordHashHex,
      name.trim(),
      cpf.replace(/\D/g, '')
    ).run();

    // Create delivery person
    await c.env.DB.prepare(
      `INSERT INTO delivery_people (id, user_id, cpf, cnh_number, cnh_category, vehicle_type, vehicle_plate, vehicle_model, status, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'offline', 1)`
    ).bind(
      deliveryId,
      userId,
      cpf.replace(/\D/g, ''),
      cnh_number || null,
      cnh_category || null,
      vehicle_type || 'bike',
      vehicle_plate || null,
      vehicle_model || null
    ).run();

    return c.json({
      success: true,
      message: 'Delivery person registered successfully',
      data: { userId, deliveryId }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error registering delivery person' });
  }
});

// Login delivery person
app.post('/api/delivery/login', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;

    if (!email || !password) {
      throw new HTTPException(400, { message: 'Email and password required' });
    }

    const user = await c.env.DB.prepare(
      `SELECT u.*, d.id as delivery_id, d.status as delivery_status, d.is_available
       FROM users u
       JOIN delivery_people d ON u.id = d.user_id
       WHERE u.email = ? AND u.role = 'delivery'`
    ).bind(email.toLowerCase().trim()).first();

    if (!user) {
      throw new HTTPException(401, { message: 'Invalid credentials' });
    }

    // Verify password
    const passwordHash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    const passwordHashHex = Array.from(new Uint8Array(passwordHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (user.password_hash !== passwordHashHex) {
      throw new HTTPException(401, { message: 'Invalid credentials' });
    }

    // Generate tokens
    const accessToken = await signJWT(
      { userId: user.id, role: 'delivery', deliveryId: user.delivery_id },
      c.env.JWT_SECRET,
      '15m'
    );

    const refreshToken = await signJWT(
      { userId: user.id, type: 'refresh' },
      c.env.JWT_REFRESH_SECRET,
      '30d'
    );

    return c.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: 'delivery',
          deliveryId: user.delivery_id,
          status: user.delivery_status,
          isAvailable: user.is_available === 1
        }
      }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error during login' });
  }
});

// Get delivery person profile
app.get('/api/delivery/me', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    const delivery = await c.env.DB.prepare(
      `SELECT d.*, u.email, u.phone, u.name
       FROM delivery_people d
       JOIN users u ON d.user_id = u.id
       WHERE d.user_id = ?`
    ).bind(user.userId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    return c.json({
      success: true,
      data: { delivery }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error fetching profile' });
  }
});

// Update delivery person status (online/offline)
app.put('/api/delivery/status', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { status, is_available } = body;

    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    const delivery = await c.env.DB.prepare(
      'SELECT id FROM delivery_people WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    const updates = [];
    const params = [];

    if (status) {
      updates.push('status = ?');
      params.push(status);
    }

    if (is_available !== undefined) {
      updates.push('is_available = ?');
      params.push(is_available ? 1 : 0);
    }

    if (updates.length === 0) {
      throw new HTTPException(400, { message: 'No updates provided' });
    }

    updates.push('updated_at = ?');
    params.push(Math.floor(Date.now() / 1000));
    params.push(user.userId);

    await c.env.DB.prepare(
      `UPDATE delivery_people SET ${updates.join(', ')} WHERE user_id = ?`
    ).bind(...params).run();

    return c.json({
      success: true,
      message: 'Status updated successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error updating status' });
  }
});

// Update delivery person location (real-time tracking)
app.post('/api/delivery/location', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const { latitude, longitude, accuracy, speed, heading, order_id } = body;

    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    if (!latitude || !longitude) {
      throw new HTTPException(400, { message: 'Latitude and longitude required' });
    }

    const delivery = await c.env.DB.prepare(
      'SELECT id FROM delivery_people WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    const locationId = generateUUID();
    const timestamp = Math.floor(Date.now() / 1000);

    // Save location history
    await c.env.DB.prepare(
      `INSERT INTO delivery_locations (id, delivery_person_id, order_id, latitude, longitude, accuracy, speed, heading, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      locationId,
      delivery.id,
      order_id || null,
      latitude,
      longitude,
      accuracy || null,
      speed || null,
      heading || null,
      timestamp
    ).run();

    // Update current location
    await c.env.DB.prepare(
      `UPDATE delivery_people 
       SET current_latitude = ?, current_longitude = ?, last_location_update = ?
       WHERE id = ?`
    ).bind(latitude, longitude, timestamp, delivery.id).run();

    return c.json({
      success: true,
      message: 'Location updated successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error updating location' });
  }
});

// Get available orders for delivery
app.get('/api/delivery/orders/available', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    const orders = await c.env.DB.prepare(
      `SELECT o.*, 
              a.street, a.number, a.complement, a.neighborhood, a.city, a.state, a.zip_code,
              a.latitude as delivery_latitude, a.longitude as delivery_longitude,
              v.store_name, v.id as vendor_id,
              u.name as customer_name, u.phone as customer_phone
       FROM orders o
       JOIN addresses a ON o.delivery_address_id = a.id
       JOIN vendors v ON o.vendor_id = v.id
       JOIN users u ON o.customer_id = u.id
       WHERE o.status = 'ready' AND o.delivery_person_id IS NULL
       ORDER BY o.created_at ASC
       LIMIT 20`
    ).all();

    return c.json({
      success: true,
      data: { orders: orders.results || [] }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error fetching available orders' });
  }
});

// Accept order for delivery
app.post('/api/delivery/orders/:orderId/accept', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const orderId = c.req.param('orderId');

    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    const delivery = await c.env.DB.prepare(
      'SELECT id, is_available FROM delivery_people WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    if (!delivery.is_available) {
      throw new HTTPException(400, { message: 'Delivery person is not available' });
    }

    // Check if order is available
    const order = await c.env.DB.prepare(
      'SELECT id, status, delivery_person_id FROM orders WHERE id = ?'
    ).bind(orderId).first();

    if (!order) {
      throw new HTTPException(404, { message: 'Order not found' });
    }

    if (order.status !== 'ready') {
      throw new HTTPException(400, { message: 'Order is not ready for delivery' });
    }

    if (order.delivery_person_id) {
      throw new HTTPException(400, { message: 'Order already assigned' });
    }

    // Assign order to delivery person
    await c.env.DB.prepare(
      `UPDATE orders 
       SET delivery_person_id = ?, status = 'out_for_delivery', updated_at = ?
       WHERE id = ?`
    ).bind(delivery.id, Math.floor(Date.now() / 1000), orderId).run();

    // Update delivery person status to busy
    await c.env.DB.prepare(
      `UPDATE delivery_people 
       SET status = 'busy', is_available = 0, updated_at = ?
       WHERE id = ?`
    ).bind(Math.floor(Date.now() / 1000), delivery.id).run();

    return c.json({
      success: true,
      message: 'Order accepted successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error accepting order' });
  }
});

// Get delivery person's active orders
app.get('/api/delivery/orders/active', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    const delivery = await c.env.DB.prepare(
      'SELECT id FROM delivery_people WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    const orders = await c.env.DB.prepare(
      `SELECT o.*, 
              a.street, a.number, a.complement, a.neighborhood, a.city, a.state, a.zip_code,
              a.latitude as delivery_latitude, a.longitude as delivery_longitude,
              v.store_name, v.id as vendor_id,
              u.name as customer_name, u.phone as customer_phone
       FROM orders o
       JOIN addresses a ON o.delivery_address_id = a.id
       JOIN vendors v ON o.vendor_id = v.id
       JOIN users u ON o.customer_id = u.id
       WHERE o.delivery_person_id = ? AND o.status IN ('out_for_delivery', 'ready')
       ORDER BY o.created_at ASC`
    ).bind(delivery.id).all();

    return c.json({
      success: true,
      data: { orders: orders.results || [] }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error fetching active orders' });
  }
});

// Mark order as delivered
app.post('/api/delivery/orders/:orderId/deliver', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const orderId = c.req.param('orderId');

    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    const delivery = await c.env.DB.prepare(
      'SELECT id FROM delivery_people WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    // Check if order belongs to this delivery person
    const order = await c.env.DB.prepare(
      'SELECT id, status, delivery_person_id, total FROM orders WHERE id = ?'
    ).bind(orderId).first();

    if (!order) {
      throw new HTTPException(404, { message: 'Order not found' });
    }

    if (order.delivery_person_id !== delivery.id) {
      throw new HTTPException(403, { message: 'Order does not belong to this delivery person' });
    }

    if (order.status !== 'out_for_delivery') {
      throw new HTTPException(400, { message: 'Order is not out for delivery' });
    }

    const now = Math.floor(Date.now() / 1000);

    // Update order status
    await c.env.DB.prepare(
      `UPDATE orders 
       SET status = 'delivered', delivered_at = ?, updated_at = ?
       WHERE id = ?`
    ).bind(now, now, orderId).run();

    // Calculate delivery fee (5% of order total)
    const deliveryFee = order.total * 0.05;

    // Update delivery person stats
    await c.env.DB.prepare(
      `UPDATE delivery_people 
       SET total_deliveries = total_deliveries + 1,
           completed_deliveries = completed_deliveries + 1,
           total_earnings = total_earnings + ?,
           status = 'online',
           is_available = 1,
           updated_at = ?
       WHERE id = ?`
    ).bind(deliveryFee, now, delivery.id).run();

    return c.json({
      success: true,
      message: 'Order marked as delivered successfully',
      data: { deliveryFee }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error marking order as delivered' });
  }
});

// Get delivery person statistics
app.get('/api/delivery/stats', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    if (user.role !== 'delivery') {
      throw new HTTPException(403, { message: 'Access denied' });
    }

    const delivery = await c.env.DB.prepare(
      `SELECT d.*, 
              COUNT(DISTINCT CASE WHEN o.status = 'delivered' THEN o.id END) as completed_count,
              COUNT(DISTINCT CASE WHEN o.status = 'out_for_delivery' THEN o.id END) as active_count
       FROM delivery_people d
       LEFT JOIN orders o ON o.delivery_person_id = d.id
       WHERE d.user_id = ?
       GROUP BY d.id`
    ).bind(user.userId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    return c.json({
      success: true,
      data: {
        stats: {
          totalDeliveries: delivery.total_deliveries || 0,
          completedDeliveries: delivery.completed_deliveries || 0,
          cancelledDeliveries: delivery.cancelled_deliveries || 0,
          totalEarnings: delivery.total_earnings || 0,
          rating: delivery.rating || 5.0,
          activeOrders: delivery.active_count || 0
        }
      }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error fetching statistics' });
  }
});

// Get real-time location of delivery person (for customer tracking)
app.get('/api/delivery/:deliveryId/location', async (c) => {
  try {
    const deliveryId = c.req.param('deliveryId');

    const delivery = await c.env.DB.prepare(
      'SELECT current_latitude, current_longitude, last_location_update FROM delivery_people WHERE id = ?'
    ).bind(deliveryId).first();

    if (!delivery) {
      throw new HTTPException(404, { message: 'Delivery person not found' });
    }

    // Get latest location from history
    const latestLocation = await c.env.DB.prepare(
      `SELECT latitude, longitude, accuracy, speed, heading, timestamp
       FROM delivery_locations
       WHERE delivery_person_id = ?
       ORDER BY timestamp DESC
       LIMIT 1`
    ).bind(deliveryId).first();

    return c.json({
      success: true,
      data: {
        current: {
          latitude: delivery.current_latitude,
          longitude: delivery.current_longitude,
          lastUpdate: delivery.last_location_update
        },
        latest: latestLocation || null
      }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error fetching location' });
  }
});

// Error handler global - GARANTIR que sempre retorne JSON válido
app.onError((err, c) => {
  console.error('Erro capturado:', err);
  
  if (err instanceof HTTPException) {
    return c.json({
      success: false,
      message: err.message || 'Erro na requisição',
      error: err.message
    }, err.status || 500);
  }
  
  // Erro não tratado
  return c.json({
    success: false,
    message: 'Erro interno do servidor. Tente novamente.',
    error: err.message || 'Unknown error'
  }, 500);
});

// Not found handler
app.notFound((c) => {
  return c.json({
    success: false,
    message: 'Rota não encontrada',
    error: 'Not Found'
  }, 404);
});

// ========== ADMIN: MIGRATE ROUTE HASH ==========
// Endpoint para migrar todos os produtos e vendors sem route_hash
app.post('/api/admin/migrate-route-hash', async (c) => {
  try {
    // Buscar todos os produtos sem route_hash
    const productsWithoutHash = await c.env.DB.prepare(
      'SELECT id FROM products WHERE route_hash IS NULL OR route_hash = ""'
    ).all();

    let productsUpdated = 0;
    for (const product of productsWithoutHash.results || []) {
      const routeHash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
      try {
        await c.env.DB.prepare('UPDATE products SET route_hash = ? WHERE id = ?')
          .bind(routeHash, product.id).run();
        productsUpdated++;
      } catch (e) {
        // Ignorar erro
      }
    }

    // Buscar todos os vendors sem route_hash
    const vendorsWithoutHash = await c.env.DB.prepare(
      'SELECT id FROM vendors WHERE route_hash IS NULL OR route_hash = ""'
    ).all();

    let vendorsUpdated = 0;
    for (const vendor of vendorsWithoutHash.results || []) {
      const routeHash = generateRouteHash(vendor.id, 'vendor', c.env.JWT_SECRET);
      try {
        await c.env.DB.prepare('UPDATE vendors SET route_hash = ? WHERE id = ?')
          .bind(routeHash, vendor.id).run();
        vendorsUpdated++;
      } catch (e) {
        // Ignorar erro
      }
    }

    // Buscar todos os orders sem route_hash
    const ordersWithoutHash = await c.env.DB.prepare(
      'SELECT id FROM orders WHERE route_hash IS NULL OR route_hash = ""'
    ).all();

    let ordersUpdated = 0;
    for (const order of ordersWithoutHash.results || []) {
      const routeHash = generateRouteHash(order.id, 'order', c.env.JWT_SECRET);
      try {
        await c.env.DB.prepare('UPDATE orders SET route_hash = ? WHERE id = ?')
          .bind(routeHash, order.id).run();
        ordersUpdated++;
      } catch (e) {
        // Ignorar erro
      }
    }

    return c.json({
      success: true,
      message: 'Migração concluída',
      data: {
        productsUpdated,
        vendorsUpdated,
        ordersUpdated,
        total: productsUpdated + vendorsUpdated + ordersUpdated
      }
    });
  } catch (error) {
    return c.json({
      success: false,
      message: error.message
    }, 500);
  }
});

// ========== USER SETTINGS ==========
app.get('/api/users/settings', authenticateToken, async (c) => {
  const user = c.get('user');
  
  try {
    // Buscar ou criar configurações do usuário
    let settings = await c.env.DB.prepare(
      'SELECT * FROM user_settings WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!settings) {
      // Criar configurações padrão
      const settingsId = generateUUID();
      await c.env.DB.prepare(
        `INSERT INTO user_settings (id, user_id, email_notifications, sms_notifications, push_notifications, marketing_emails, two_factor_enabled)
         VALUES (?, ?, 1, 0, 1, 0, 0)`
      ).bind(settingsId, user.userId).run();
      
      settings = await c.env.DB.prepare(
        'SELECT * FROM user_settings WHERE user_id = ?'
      ).bind(user.userId).first();
    }

    return c.json({
      success: true,
      data: settings
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error loading settings' });
  }
});

app.put('/api/users/settings', authenticateToken, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  
  try {
    const { email_notifications, sms_notifications, push_notifications, marketing_emails, two_factor_enabled } = body;
    
    // Verificar se existe
    const existing = await c.env.DB.prepare(
      'SELECT id FROM user_settings WHERE user_id = ?'
    ).bind(user.userId).first();

    if (existing) {
      await c.env.DB.prepare(
        `UPDATE user_settings 
         SET email_notifications = ?, sms_notifications = ?, push_notifications = ?, 
             marketing_emails = ?, two_factor_enabled = ?, updated_at = ?
         WHERE user_id = ?`
      ).bind(
        email_notifications ? 1 : 0,
        sms_notifications ? 1 : 0,
        push_notifications ? 1 : 0,
        marketing_emails ? 1 : 0,
        two_factor_enabled ? 1 : 0,
        Date.now(),
        user.userId
      ).run();
    } else {
      const settingsId = generateUUID();
      await c.env.DB.prepare(
        `INSERT INTO user_settings (id, user_id, email_notifications, sms_notifications, push_notifications, marketing_emails, two_factor_enabled)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        settingsId,
        user.userId,
        email_notifications ? 1 : 0,
        sms_notifications ? 1 : 0,
        push_notifications ? 1 : 0,
        marketing_emails ? 1 : 0,
        two_factor_enabled ? 1 : 0
      ).run();
    }

    return c.json({
      success: true,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error updating settings' });
  }
});

app.post('/api/auth/change-password', authenticateToken, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  const { current_password, new_password } = body;

  if (!current_password || !new_password) {
    throw new HTTPException(400, { message: 'Current password and new password are required' });
  }

  try {
    // Buscar usuário
    const dbUser = await c.env.DB.prepare(
      'SELECT password_hash FROM users WHERE id = ?'
    ).bind(user.userId).first();

    if (!dbUser) {
      throw new HTTPException(404, { message: 'User not found' });
    }

    // Verificar senha atual
    const currentHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(current_password + c.env.JWT_SECRET)
    ).then(hash => Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join(''));

    if (dbUser.password_hash !== currentHash) {
      throw new HTTPException(400, { message: 'Current password is incorrect' });
    }

    // Gerar novo hash
    const newHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(new_password + c.env.JWT_SECRET)
    ).then(hash => Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join(''));

    // Atualizar senha
    await c.env.DB.prepare(
      'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?'
    ).bind(newHash, Date.now(), user.userId).run();

    return c.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error;
    }
    throw new HTTPException(500, { message: 'Error changing password' });
  }
});

// ========== MESSAGES ==========
app.get('/api/messages/conversations', authenticateToken, async (c) => {
  const user = c.get('user');
  
  try {
    // Buscar todas as conversas do usuário (customer ou vendor)
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    const userRole = dbUser?.role || 'customer';
    
    let conversations;
    if (userRole === 'vendor') {
      // Se for vendor, buscar conversas onde ele é o vendor
      conversations = await c.env.DB.prepare(
        `SELECT c.*, 
                u.id as other_user_id,
                u.name as other_user_name,
                u.email as other_user_email,
                u.role as other_user_role,
                c.vendor_unread_count as unread_count,
                c.last_message as last_message_content,
                c.last_message_at as last_message_created_at
         FROM conversations c
         JOIN users u ON c.customer_id = u.id
         JOIN vendors v ON c.vendor_id = v.id
         WHERE v.user_id = ?
         ORDER BY c.last_message_at DESC NULLS LAST`
      ).bind(user.userId).all();
    } else {
      // Se for customer, buscar conversas onde ele é o customer
      conversations = await c.env.DB.prepare(
        `SELECT c.*, 
                u.id as other_user_id,
                u.name as other_user_name,
                u.email as other_user_email,
                u.role as other_user_role,
                c.customer_unread_count as unread_count,
                c.last_message as last_message_content,
                c.last_message_at as last_message_created_at
         FROM conversations c
         JOIN vendors v ON c.vendor_id = v.id
         JOIN users u ON v.user_id = u.id
         WHERE c.customer_id = ?
         ORDER BY c.last_message_at DESC NULLS LAST`
      ).bind(user.userId).all();
    }

    const formattedConversations = (conversations.results || []).map(conv => ({
      id: conv.id,
      other_user: {
        id: conv.other_user_id,
        name: conv.other_user_name,
        email: conv.other_user_email,
        role: conv.other_user_role,
      },
      unread_count: conv.unread_count || 0,
      last_message: conv.last_message_content ? {
        content: conv.last_message_content,
        created_at: conv.last_message_created_at,
      } : null,
    }));

    return c.json({
      success: true,
      data: { conversations: formattedConversations }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error loading conversations' });
  }
});

app.get('/api/messages/:conversationId', authenticateToken, async (c) => {
  const user = c.get('user');
  const conversationId = c.req.param('conversationId');
  
  try {
    // Verificar se o usuário pertence à conversa
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    const userRole = dbUser?.role || 'customer';
    
    let conversation;
    if (userRole === 'vendor') {
      conversation = await c.env.DB.prepare(
        `SELECT c.* FROM conversations c
         JOIN vendors v ON c.vendor_id = v.id
         WHERE c.id = ? AND v.user_id = ?`
      ).bind(conversationId, user.userId).first();
    } else {
      conversation = await c.env.DB.prepare(
        'SELECT * FROM conversations WHERE id = ? AND customer_id = ?'
      ).bind(conversationId, user.userId).first();
    }

    if (!conversation) {
      throw new HTTPException(404, { message: 'Conversation not found' });
    }

    // Buscar mensagens (ajustar para schema atual: message ao invés de content, receiver_id)
    const messages = await c.env.DB.prepare(
      `SELECT m.id, m.conversation_id, m.sender_id, m.receiver_id, m.message as content, m.message_type, m.is_read, m.created_at, u.name as sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC`
    ).bind(conversationId).all();

    // Marcar mensagens como lidas
    await c.env.DB.prepare(
      'UPDATE messages SET is_read = 1, read_at = ? WHERE conversation_id = ? AND receiver_id = ? AND is_read = 0'
    ).bind(Date.now(), conversationId, user.userId).run();

    return c.json({
      success: true,
      data: { messages: messages.results || [] }
    });
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error;
    }
    throw new HTTPException(500, { message: 'Error loading messages' });
  }
});

app.post('/api/messages', authenticateToken, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  const { conversation_id, message, recipient_id, vendor_id } = body;

  if (!message || (!conversation_id && !recipient_id && !vendor_id)) {
    throw new HTTPException(400, { message: 'Message and conversation_id or recipient_id or vendor_id are required' });
  }

  try {
    let conversationId = conversation_id;
    let receiverId = recipient_id;

    // Se não há conversation_id, criar nova conversa
    if (!conversationId) {
      const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
      const userRole = dbUser?.role || 'customer';
      
      if (userRole === 'customer' && vendor_id) {
        // Customer iniciando conversa com vendor
        const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE id = ? OR user_id = ?').bind(vendor_id, vendor_id).first();
        if (!vendor) {
          throw new HTTPException(404, { message: 'Vendor not found' });
        }
        
        // Verificar se já existe conversa
        const existing = await c.env.DB.prepare(
          'SELECT id FROM conversations WHERE customer_id = ? AND vendor_id = ?'
        ).bind(user.userId, vendor.id).first();

        if (existing) {
          conversationId = existing.id;
        } else {
          conversationId = generateUUID();
          await c.env.DB.prepare(
            'INSERT INTO conversations (id, customer_id, vendor_id, created_at) VALUES (?, ?, ?, ?)'
          ).bind(conversationId, user.userId, vendor.id, Date.now()).run();
        }
        receiverId = vendor.user_id;
      } else if (userRole === 'vendor' && recipient_id) {
        // Vendor respondendo a customer
        const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.userId).first();
        if (!vendor) {
          throw new HTTPException(404, { message: 'Vendor not found' });
        }
        
        const existing = await c.env.DB.prepare(
          'SELECT id FROM conversations WHERE customer_id = ? AND vendor_id = ?'
        ).bind(recipient_id, vendor.id).first();

        if (existing) {
          conversationId = existing.id;
        } else {
          conversationId = generateUUID();
          await c.env.DB.prepare(
            'INSERT INTO conversations (id, customer_id, vendor_id, created_at) VALUES (?, ?, ?, ?)'
          ).bind(conversationId, recipient_id, vendor.id, Date.now()).run();
        }
        receiverId = recipient_id;
      } else {
        throw new HTTPException(400, { message: 'Invalid conversation parameters' });
      }
    } else {
      // Se já tem conversation_id, buscar receiver_id
      const conversation = await c.env.DB.prepare('SELECT * FROM conversations WHERE id = ?').bind(conversationId).first();
      if (!conversation) {
        throw new HTTPException(404, { message: 'Conversation not found' });
      }
      
      const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
      const userRole = dbUser?.role || 'customer';
      
      if (userRole === 'customer') {
        const vendor = await c.env.DB.prepare('SELECT user_id FROM vendors WHERE id = ?').bind(conversation.vendor_id).first();
        receiverId = vendor?.user_id;
      } else {
        receiverId = conversation.customer_id;
      }
    }

    // Criar mensagem (usar 'message' ao invés de 'content')
    const messageId = generateUUID();
    const now = Math.floor(Date.now() / 1000);
    await c.env.DB.prepare(
      'INSERT INTO messages (id, conversation_id, sender_id, receiver_id, message, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(messageId, conversationId, user.userId, receiverId, message, now).run();

    // Atualizar última mensagem na conversa
    await c.env.DB.prepare(
      'UPDATE conversations SET last_message = ?, last_message_at = ?, updated_at = ? WHERE id = ?'
    ).bind(message, now, now, conversationId).run();

    // Atualizar contador de não lidas
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    const userRole = dbUser?.role || 'customer';
    
    if (userRole === 'customer') {
      await c.env.DB.prepare(
        'UPDATE conversations SET vendor_unread_count = vendor_unread_count + 1 WHERE id = ?'
      ).bind(conversationId).run();
    } else {
      await c.env.DB.prepare(
        'UPDATE conversations SET customer_unread_count = customer_unread_count + 1 WHERE id = ?'
      ).bind(conversationId).run();
    }

    return c.json({
      success: true,
      data: {
        message: {
          id: messageId,
          conversation_id: conversationId,
          sender_id: user.userId,
          receiver_id: receiverId,
          content: message,
          created_at: now,
        }
      }
    });
  } catch (error) {
    if (error instanceof HTTPException) {
      throw error;
    }
    throw new HTTPException(500, { message: 'Error sending message' });
  }
});

// ========== UPLOAD ENDPOINTS ==========
// Upload avatar
app.post('/api/upload/avatar', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const formData = await c.req.formData();
    const file = formData.get('avatar');

    if (!file || !(file instanceof File)) {
      throw new HTTPException(400, { message: 'No file provided' });
    }

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      throw new HTTPException(400, { message: 'File must be an image' });
    }

    // Validar tamanho (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw new HTTPException(400, { message: 'File size must be less than 5MB' });
    }

    // Converter para base64 (Cloudflare Workers não tem sistema de arquivos)
    const arrayBuffer = await file.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    const dataUrl = `data:${file.type};base64,${base64}`;

    // Salvar URL no banco (em produção, usar Cloudflare R2 ou similar)
    await c.env.DB.prepare(
      'UPDATE users SET avatar_url = ?, updated_at = ? WHERE id = ?'
    ).bind(dataUrl, Date.now(), user.userId).run();

    return c.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: { avatar_url: dataUrl }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error uploading avatar' });
  }
});

// Upload product images
app.post('/api/upload/product-images', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    // Verificar se é vendor
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    if (dbUser?.role !== 'vendor') {
      throw new HTTPException(403, { message: 'Only vendors can upload product images' });
    }

    const formData = await c.req.formData();
    const files = formData.getAll('images');

    if (!files || files.length === 0) {
      throw new HTTPException(400, { message: 'No files provided' });
    }

    if (files.length > 10) {
      throw new HTTPException(400, { message: 'Maximum 10 images allowed' });
    }

    const uploadedImages = [];

    for (const file of files) {
      if (!(file instanceof File)) continue;

      // Validar tipo
      if (!file.type.startsWith('image/')) {
        continue;
      }

      // Validar tamanho (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        continue;
      }

      // Converter para base64
      const arrayBuffer = await file.arrayBuffer();
      const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
      const dataUrl = `data:${file.type};base64,${base64}`;
      uploadedImages.push(dataUrl);
    }

    return c.json({
      success: true,
      message: 'Images uploaded successfully',
      data: { images: uploadedImages }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error uploading images' });
  }
});

// Create product (vendor only)
app.post('/api/products', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    // Verificar se é vendor
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    if (dbUser?.role !== 'vendor') {
      throw new HTTPException(403, { message: 'Only vendors can create products' });
    }

    // Buscar vendor_id
    const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.userId).first();
    if (!vendor) {
      throw new HTTPException(404, { message: 'Vendor not found' });
    }

    const formData = await c.req.formData();
    const name = formData.get('name');
    const description = formData.get('description');
    const price = parseFloat(formData.get('price') || '0');
    const original_price = formData.get('original_price') ? parseFloat(formData.get('original_price')) : null;
    const stock = parseInt(formData.get('stock') || '0');
    const category_id = formData.get('category_id') || null;
    const sku = formData.get('sku') || null;
    const weight = formData.get('weight') ? parseFloat(formData.get('weight')) : null;
    const dimensions = formData.get('dimensions') || null;

    if (!name || !price || price <= 0) {
      throw new HTTPException(400, { message: 'Name and price are required' });
    }

    // Processar imagens
    const imageFiles = formData.getAll('images');
    const images = [];
    for (const file of imageFiles) {
      if (file instanceof File && file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
        const arrayBuffer = await file.arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
        images.push(`data:${file.type};base64,${base64}`);
      }
    }

    const productId = generateUUID();
    const routeHash = generateRouteHash(productId, 'product', c.env.JWT_SECRET);
    const productSku = sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    await c.env.DB.prepare(
      `INSERT INTO products (id, route_hash, vendor_id, category_id, sku, name, description, price, original_price, stock, weight, dimensions, images, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
    ).bind(
      productId,
      routeHash,
      vendor.id,
      category_id,
      productSku,
      name,
      description || null,
      price,
      original_price,
      stock,
      weight,
      dimensions,
      JSON.stringify(images),
      Date.now(),
      Date.now()
    ).run();

    return c.json({
      success: true,
      message: 'Product created successfully',
      data: { product: { id: productId, route_hash: routeHash } }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error creating product' });
  }
});

// Update product (vendor only)
app.put('/api/products/:id', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const productId = c.req.param('id');

    // Verificar se é vendor
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    if (dbUser?.role !== 'vendor') {
      throw new HTTPException(403, { message: 'Only vendors can update products' });
    }

    // Verificar se produto pertence ao vendor
    const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.userId).first();
    const product = await c.env.DB.prepare('SELECT * FROM products WHERE id = ? AND vendor_id = ?').bind(productId, vendor.id).first();
    if (!product) {
      throw new HTTPException(404, { message: 'Product not found' });
    }

    const formData = await c.req.formData();
    const updates = {};
    
    if (formData.get('name')) updates.name = formData.get('name');
    if (formData.get('description') !== null) updates.description = formData.get('description');
    if (formData.get('price')) updates.price = parseFloat(formData.get('price'));
    if (formData.get('original_price') !== null) updates.original_price = formData.get('original_price') ? parseFloat(formData.get('original_price')) : null;
    if (formData.get('stock') !== null) updates.stock = parseInt(formData.get('stock') || '0');
    if (formData.get('category_id') !== null) updates.category_id = formData.get('category_id') || null;
    if (formData.get('sku') !== null) updates.sku = formData.get('sku') || null;
    if (formData.get('weight') !== null) updates.weight = formData.get('weight') ? parseFloat(formData.get('weight')) : null;
    if (formData.get('dimensions') !== null) updates.dimensions = formData.get('dimensions') || null;

    // Processar imagens se fornecidas
    const imageFiles = formData.getAll('images');
    if (imageFiles.length > 0) {
      const images = [];
      for (const file of imageFiles) {
        if (file instanceof File && file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
          const arrayBuffer = await file.arrayBuffer();
          const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
          images.push(`data:${file.type};base64,${base64}`);
        }
      }
      if (images.length > 0) {
        updates.images = JSON.stringify(images);
      }
    }

    const setClause = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates);
    values.push(Date.now(), productId);

    await c.env.DB.prepare(
      `UPDATE products SET ${setClause}, updated_at = ? WHERE id = ?`
    ).bind(...values).run();

    return c.json({
      success: true,
      message: 'Product updated successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error updating product' });
  }
});

// Delete product (vendor only)
app.delete('/api/products/:id', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const productId = c.req.param('id');

    // Verificar se é vendor
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    if (dbUser?.role !== 'vendor') {
      throw new HTTPException(403, { message: 'Only vendors can delete products' });
    }

    // Verificar se produto pertence ao vendor
    const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.userId).first();
    const result = await c.env.DB.prepare('DELETE FROM products WHERE id = ? AND vendor_id = ?').bind(productId, vendor.id).run();

    if (result.changes === 0) {
      throw new HTTPException(404, { message: 'Product not found' });
    }

    return c.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error deleting product' });
  }
});

// Get vendor's products
app.get('/api/products/vendor/my-products', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    
    // Verificar se é vendor
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();
    if (dbUser?.role !== 'vendor') {
      throw new HTTPException(403, { message: 'Only vendors can access this endpoint' });
    }

    const vendor = await c.env.DB.prepare('SELECT id FROM vendors WHERE user_id = ?').bind(user.userId).first();
    if (!vendor) {
      throw new HTTPException(404, { message: 'Vendor not found' });
    }

    const productsResult = await c.env.DB.prepare(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.vendor_id = ?
       ORDER BY p.created_at DESC`
    ).bind(vendor.id).all();

    // Garantir route_hash
    const products = (productsResult.results || []).map(product => {
      if (!product.route_hash && product.id) {
        const routeHash = generateRouteHash(product.id, 'product', c.env.JWT_SECRET);
        product.route_hash = routeHash;
        // Salvar no banco
        c.env.DB.prepare('UPDATE products SET route_hash = ? WHERE id = ?').bind(routeHash, product.id).run().catch(() => {});
      }
      // Parse images JSON
      if (product.images) {
        try {
          product.images = JSON.parse(product.images);
        } catch (e) {
          product.images = [];
        }
      } else {
        product.images = [];
      }
      return product;
    });

    return c.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error loading products' });
  }
});

// ==================== PRODUCT REVIEWS ====================

// Get product reviews
app.get('/api/products/:id/reviews', async (c) => {
  try {
    const productId = c.req.param('id');
    const limit = parseInt(c.req.query('limit') || '10');
    const offset = parseInt(c.req.query('offset') || '0');

    const reviewsResult = await c.env.DB.prepare(
      `SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
       FROM product_reviews r
       LEFT JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? AND r.is_approved = 1
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`
    ).bind(productId, limit, offset).all();

    const reviews = reviewsResult.results || [];

    // Get average rating
    const avgResult = await c.env.DB.prepare(
      `SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews
       FROM product_reviews
       WHERE product_id = ? AND is_approved = 1`
    ).bind(productId).first();

    return c.json({
      success: true,
      data: {
        reviews,
        averageRating: avgResult?.avg_rating || 0,
        totalReviews: avgResult?.total_reviews || 0
      }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error fetching reviews' });
  }
});

// Create product review
app.post('/api/products/:id/reviews', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const productId = c.req.param('id');
    const { rating, title, comment, orderId } = await c.req.json();

    if (!rating || rating < 1 || rating > 5) {
      throw new HTTPException(400, { message: 'Rating must be between 1 and 5' });
    }

    // Check if review already exists
    const existing = await c.env.DB.prepare(
      'SELECT id FROM product_reviews WHERE product_id = ? AND user_id = ?'
    ).bind(productId, user.userId).first();

    if (existing) {
      throw new HTTPException(400, { message: 'You have already reviewed this product' });
    }

    const reviewId = generateUUID();
    const isVerified = orderId ? 1 : 0;

    await c.env.DB.prepare(
      `INSERT INTO product_reviews (id, product_id, user_id, order_id, rating, title, comment, is_verified_purchase, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(reviewId, productId, user.userId, orderId || null, rating, title || null, comment || null, isVerified, Date.now()).run();

    // Update product average rating
    const avgResult = await c.env.DB.prepare(
      `SELECT AVG(rating) as avg_rating, COUNT(*) as review_count
       FROM product_reviews
       WHERE product_id = ? AND is_approved = 1`
    ).bind(productId).first();

    await c.env.DB.prepare(
      'UPDATE products SET average_rating = ?, review_count = ? WHERE id = ?'
    ).bind(avgResult?.avg_rating || 0, avgResult?.review_count || 0, productId).run();

    return c.json({
      success: true,
      message: 'Review created successfully',
      data: { reviewId }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error creating review' });
  }
});

// ==================== REFERRALS ====================

// Get user referral code
app.get('/api/referrals/my-code', authenticateToken, async (c) => {
  try {
    const user = c.get('user');

    // Get or create referral code
    let referral = await c.env.DB.prepare(
      'SELECT * FROM referrals WHERE referrer_id = ? ORDER BY created_at DESC LIMIT 1'
    ).bind(user.userId).first();

    if (!referral) {
      const referralId = generateUUID();
      const referralCode = `REF${user.userId.substring(0, 8).toUpperCase()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      
      await c.env.DB.prepare(
        `INSERT INTO referrals (id, referrer_id, referral_code, status, expires_at, created_at)
         VALUES (?, ?, ?, 'pending', ?, ?)`
      ).bind(referralId, user.userId, referralCode, Date.now() + (365 * 24 * 60 * 60 * 1000), Date.now()).run();

      referral = await c.env.DB.prepare('SELECT * FROM referrals WHERE id = ?').bind(referralId).first();
    }

    // Get referral stats
    const statsResult = await c.env.DB.prepare(
      `SELECT 
        COUNT(*) as total_referrals,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_referrals,
        SUM(reward_amount) as total_rewards
       FROM referrals
       WHERE referrer_id = ?`
    ).bind(user.userId).first();

    return c.json({
      success: true,
      data: {
        referralCode: referral.referral_code,
        stats: {
          totalReferrals: statsResult?.total_referrals || 0,
          completedReferrals: statsResult?.completed_referrals || 0,
          totalRewards: statsResult?.total_rewards || 0
        }
      }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error fetching referral code' });
  }
});

// Use referral code
app.post('/api/referrals/use', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const { referralCode } = await c.req.json();

    if (!referralCode) {
      throw new HTTPException(400, { message: 'Referral code is required' });
    }

    const referral = await c.env.DB.prepare(
      'SELECT * FROM referrals WHERE referral_code = ?'
    ).bind(referralCode).first();

    if (!referral) {
      throw new HTTPException(404, { message: 'Invalid referral code' });
    }

    if (referral.referrer_id === user.userId) {
      throw new HTTPException(400, { message: 'You cannot use your own referral code' });
    }

    if (referral.status !== 'pending') {
      throw new HTTPException(400, { message: 'Referral code already used' });
    }

    if (referral.expires_at && referral.expires_at < Date.now()) {
      throw new HTTPException(400, { message: 'Referral code has expired' });
    }

    // Update referral
    await c.env.DB.prepare(
      `UPDATE referrals SET referred_id = ?, status = 'completed', completed_at = ? WHERE id = ?`
    ).bind(user.userId, Date.now(), referral.id).run();

    // Award points to both users
    const rewardPoints = 100;
    
    // Award to referrer
    await c.env.DB.prepare(
      `INSERT INTO loyalty_transactions (id, user_id, points, transaction_type, source, source_id, description, created_at)
       VALUES (?, ?, ?, 'earned', 'referral', ?, 'Referral bonus', ?)`
    ).bind(generateUUID(), referral.referrer_id, rewardPoints, referral.id, Date.now()).run();

    // Award to referred user
    await c.env.DB.prepare(
      `INSERT INTO loyalty_transactions (id, user_id, points, transaction_type, source, source_id, description, created_at)
       VALUES (?, ?, ?, 'earned', 'referral', ?, 'Welcome bonus from referral', ?)`
    ).bind(generateUUID(), user.userId, rewardPoints, referral.id, Date.now()).run();

    // Update loyalty points
    await updateLoyaltyPoints(c.env.DB, referral.referrer_id);
    await updateLoyaltyPoints(c.env.DB, user.userId);

    return c.json({
      success: true,
      message: 'Referral code applied successfully',
      data: { pointsAwarded: rewardPoints }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error using referral code' });
  }
});

// Helper function to update loyalty points
async function updateLoyaltyPoints(db, userId) {
  const transactions = await db.prepare(
    `SELECT SUM(CASE WHEN transaction_type = 'earned' THEN points ELSE -points END) as total_points
     FROM loyalty_transactions
     WHERE user_id = ?`
  ).bind(userId).first();

  const totalPoints = transactions?.total_points || 0;
  const availablePoints = totalPoints; // Simplified - in production, subtract expired points

  // Calculate level
  let level = 'bronze';
  let levelPoints = 0;
  let nextLevelPoints = 100;

  if (totalPoints >= 10000) {
    level = 'diamond';
    levelPoints = totalPoints - 10000;
    nextLevelPoints = 0;
  } else if (totalPoints >= 5000) {
    level = 'platinum';
    levelPoints = totalPoints - 5000;
    nextLevelPoints = 10000;
  } else if (totalPoints >= 2000) {
    level = 'gold';
    levelPoints = totalPoints - 2000;
    nextLevelPoints = 5000;
  } else if (totalPoints >= 500) {
    level = 'silver';
    levelPoints = totalPoints - 500;
    nextLevelPoints = 2000;
  } else {
    levelPoints = totalPoints;
    nextLevelPoints = 500;
  }

  // Upsert loyalty points
  await db.prepare(
    `INSERT INTO loyalty_points (id, user_id, total_points, available_points, lifetime_points, current_level, level_points, next_level_points, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       total_points = excluded.total_points,
       available_points = excluded.available_points,
       lifetime_points = excluded.lifetime_points,
       current_level = excluded.current_level,
       level_points = excluded.level_points,
       next_level_points = excluded.next_level_points,
       updated_at = excluded.updated_at`
  ).bind(generateUUID(), userId, totalPoints, availablePoints, totalPoints, level, levelPoints, nextLevelPoints, Date.now(), Date.now()).run();
}

// ==================== ANALYTICS ====================

// Track analytics event
app.post('/api/analytics/events', async (c) => {
  try {
    const event = await c.req.json();
    const { eventType, eventName, entityType, entityId, properties, sessionId, pageUrl, referrer, userAgent } = event;

    // Get user from token if available
    let userId = null;
    try {
      const authHeader = c.req.header('Authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const payload = await jwt.verify(token, c.env.JWT_SECRET);
        userId = payload.userId;
      }
    } catch (e) {
      // No user, continue without userId
    }

    const eventId = generateUUID();
    const ipAddress = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || '';

    await c.env.DB.prepare(
      `INSERT INTO analytics_events (id, user_id, event_type, event_name, entity_type, entity_id, properties, session_id, page_url, referrer, user_agent, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      eventId,
      userId,
      eventType || 'user_action',
      eventName,
      entityType || null,
      entityId || null,
      properties ? JSON.stringify(properties) : null,
      sessionId || null,
      pageUrl || null,
      referrer || null,
      userAgent || null,
      ipAddress,
      Date.now()
    ).run();

    return c.json({
      success: true,
      data: { eventId }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error tracking event' });
  }
});

// Get analytics dashboard data
app.get('/api/analytics/dashboard', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const dbUser = await c.env.DB.prepare('SELECT role FROM users WHERE id = ?').bind(user.userId).first();

    // Only admins can access analytics dashboard
    if (dbUser?.role !== 'admin') {
      throw new HTTPException(403, { message: 'Only admins can access analytics' });
    }

    const days = parseInt(c.req.query('days') || '7');
    const startDate = Date.now() - (days * 24 * 60 * 60 * 1000);

    // Get event counts by type
    const eventsByType = await c.env.DB.prepare(
      `SELECT event_type, COUNT(*) as count
       FROM analytics_events
       WHERE created_at >= ?
       GROUP BY event_type`
    ).bind(startDate).all();

    // Get top events
    const topEvents = await c.env.DB.prepare(
      `SELECT event_name, COUNT(*) as count
       FROM analytics_events
       WHERE created_at >= ?
       GROUP BY event_name
       ORDER BY count DESC
       LIMIT 10`
    ).bind(startDate).all();

    // Get conversion funnel
    const funnel = await c.env.DB.prepare(
      `SELECT 
        SUM(CASE WHEN event_name = 'page_view' THEN 1 ELSE 0 END) as views,
        SUM(CASE WHEN event_name = 'product_view' THEN 1 ELSE 0 END) as product_views,
        SUM(CASE WHEN event_name = 'add_to_cart' THEN 1 ELSE 0 END) as add_to_cart,
        SUM(CASE WHEN event_name = 'checkout_start' THEN 1 ELSE 0 END) as checkout_start,
        SUM(CASE WHEN event_name = 'purchase' THEN 1 ELSE 0 END) as purchases
       FROM analytics_events
       WHERE created_at >= ?`
    ).bind(startDate).first();

    return c.json({
      success: true,
      data: {
        eventsByType: eventsByType.results || [],
        topEvents: topEvents.results || [],
        funnel: funnel || {}
      }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error fetching analytics' });
  }
});

// ==================== LOYALTY ====================

// Get user loyalty points
app.get('/api/loyalty/points', authenticateToken, async (c) => {
  try {
    const user = c.get('user');

    let loyalty = await c.env.DB.prepare(
      'SELECT * FROM loyalty_points WHERE user_id = ?'
    ).bind(user.userId).first();

    if (!loyalty) {
      // Initialize loyalty points
      await updateLoyaltyPoints(c.env.DB, user.userId);
      loyalty = await c.env.DB.prepare(
        'SELECT * FROM loyalty_points WHERE user_id = ?'
      ).bind(user.userId).first();
    }

    // Get recent transactions
    const transactions = await c.env.DB.prepare(
      `SELECT * FROM loyalty_transactions
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 20`
    ).bind(user.userId).all();

    return c.json({
      success: true,
      data: {
        loyalty: loyalty || {},
        transactions: transactions.results || []
      }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error fetching loyalty points' });
  }
});

// ==================== WISHLIST ====================

// Get user wishlist
app.get('/api/wishlist', authenticateToken, async (c) => {
  try {
    const user = c.get('user');

    const wishlistResult = await c.env.DB.prepare(
      `SELECT w.*, p.*, v.store_name as vendor_name
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       LEFT JOIN vendors v ON p.vendor_id = v.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`
    ).bind(user.userId).all();

    const items = (wishlistResult.results || []).map(item => {
      if (item.images) {
        try {
          item.images = JSON.parse(item.images);
        } catch (e) {
          item.images = [];
        }
      } else {
        item.images = [];
      }
      return item;
    });

    return c.json({
      success: true,
      data: { items }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error fetching wishlist' });
  }
});

// Add to wishlist
app.post('/api/wishlist', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const { productId } = await c.req.json();

    if (!productId) {
      throw new HTTPException(400, { message: 'Product ID is required' });
    }

    // Check if already in wishlist
    const existing = await c.env.DB.prepare(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?'
    ).bind(user.userId, productId).first();

    if (existing) {
      return c.json({
        success: true,
        message: 'Product already in wishlist'
      });
    }

    const wishlistId = generateUUID();
    await c.env.DB.prepare(
      'INSERT INTO wishlist (id, user_id, product_id, created_at) VALUES (?, ?, ?, ?)'
    ).bind(wishlistId, user.userId, productId, Date.now()).run();

    return c.json({
      success: true,
      message: 'Product added to wishlist'
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error adding to wishlist' });
  }
});

// Remove from wishlist
app.delete('/api/wishlist/:productId', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const productId = c.req.param('productId');

    await c.env.DB.prepare(
      'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?'
    ).bind(user.userId, productId).run();

    return c.json({
      success: true,
      message: 'Product removed from wishlist'
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error removing from wishlist' });
  }
});

// Check if product is in wishlist
app.get('/api/wishlist/check/:productId', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const productId = c.req.param('productId');

    const existing = await c.env.DB.prepare(
      'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?'
    ).bind(user.userId, productId).first();

    return c.json({
      success: true,
      data: { inWishlist: !!existing }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error checking wishlist' });
  }
});

// ==================== PRODUCT COMPARISON ====================

// Get comparison session
app.get('/api/comparison', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const sessionId = c.req.query('sessionId');

    let comparison;
    if (sessionId) {
      comparison = await c.env.DB.prepare(
        'SELECT * FROM comparison_sessions WHERE session_id = ?'
      ).bind(sessionId).first();
    } else {
      comparison = await c.env.DB.prepare(
        'SELECT * FROM comparison_sessions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(user.userId).first();
    }

    if (!comparison) {
      return c.json({
        success: true,
        data: { productIds: [] }
      });
    }

    let productIds = [];
    if (comparison.product_ids) {
      try {
        productIds = JSON.parse(comparison.product_ids);
      } catch (e) {
        productIds = [];
      }
    }

    return c.json({
      success: true,
      data: { productIds, sessionId: comparison.session_id }
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error fetching comparison' });
  }
});

// Update comparison session
app.post('/api/comparison', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const { productIds, sessionId } = await c.req.json();

    if (!Array.isArray(productIds) || productIds.length === 0) {
      throw new HTTPException(400, { message: 'Product IDs array is required' });
    }

    // Limit to 4 products
    const limitedIds = productIds.slice(0, 4);
    const newSessionId = sessionId || generateUUID();

    // Upsert comparison session
    await c.env.DB.prepare(
      `INSERT INTO comparison_sessions (id, user_id, session_id, product_ids, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(session_id) DO UPDATE SET
         product_ids = excluded.product_ids,
         updated_at = excluded.updated_at`
    ).bind(generateUUID(), user.userId, newSessionId, JSON.stringify(limitedIds), Date.now(), Date.now()).run();

    return c.json({
      success: true,
      data: { sessionId: newSessionId, productIds: limitedIds }
    });
  } catch (error) {
    if (error instanceof HTTPException) throw error;
    throw new HTTPException(500, { message: 'Error updating comparison' });
  }
});

// Clear comparison session
app.delete('/api/comparison/:sessionId', authenticateToken, async (c) => {
  try {
    const user = c.get('user');
    const sessionId = c.req.param('sessionId');

    await c.env.DB.prepare(
      'DELETE FROM comparison_sessions WHERE session_id = ? AND user_id = ?'
    ).bind(sessionId, user.userId).run();

    return c.json({
      success: true,
      message: 'Comparison cleared'
    });
  } catch (error) {
    throw new HTTPException(500, { message: 'Error clearing comparison' });
  }
});

// Export for Cloudflare Workers
export default {
  fetch: app.fetch,
};

