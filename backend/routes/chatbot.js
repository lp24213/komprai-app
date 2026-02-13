const express = require('express');
const { body, validationResult } = require('express-validator');
const { promisePool } = require('../config/database');

const router = express.Router();

// Simple chatbot with product knowledge
const productKnowledge = {
  'pizza': {
    description: 'Temos pizzas artesanais, familiares e individuais. Sabores tradicionais e especiais.',
    priceRange: 'R$ 19,90 a R$ 89,90',
    deliveryTime: '30-45 minutos',
    popular: 'Pizza Margherita, Pepperoni, 4 Queijos'
  },
  'hamburguer': {
    description: 'Hambúrgueres artesanais com carne premium, vegetariano e vegano disponíveis.',
    priceRange: 'R$ 24,90 a R$ 45,90',
    deliveryTime: '20-30 minutos',
    popular: 'Cheeseburger, Bacon Burger, Veggie Burger'
  },
  'sushi': {
    description: 'Sushi fresco, sashimi, temaki e combos. Peixe de qualidade premium.',
    priceRange: 'R$ 35,90 a R$ 150,00',
    deliveryTime: '40-60 minutos',
    popular: 'Combo Sushi, Temaki, Sashimi'
  },
  'mercado': {
    description: 'Frutas, verduras, carnes, laticínios e produtos de mercearia. Entrega rápida.',
    priceRange: 'Variado',
    deliveryTime: '45-60 minutos',
    popular: 'Cesta Básica, Frutas, Carnes'
  },
  'farmacia': {
    description: 'Medicamentos, produtos de higiene, suplementos e itens de saúde.',
    priceRange: 'Variado',
    deliveryTime: '15-25 minutos',
    popular: 'Medicamentos, Vitaminas, Higiene'
  },
  'bebidas': {
    description: 'Água, refrigerantes, cervejas, vinhos, destilados e bebidas não alcoólicas.',
    priceRange: 'R$ 3,90 a R$ 200,00',
    deliveryTime: '20-40 minutos',
    popular: 'Cerveja, Refrigerante, Água'
  },
  'construcao': {
    description: 'Cimento, tijolos, madeira, areia, brita, cascalho e materiais de construção.',
    priceRange: 'Variado',
    deliveryTime: '24-72 horas',
    popular: 'Cimento, Tijolos, Areia, Brita'
  }
};

// Chatbot endpoint
router.post('/chat', [
  body('message').notEmpty().trim(),
  body('conversation_id').optional(),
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

    const { message, conversation_id } = req.body;
    const userMessage = message.toLowerCase();

    // Search for products in database
    let productResults = [];
    try {
      const [products] = await promisePool.query(
        `SELECT p.*, v.store_name, c.name as category_name 
         FROM products p
         JOIN vendors v ON p.vendor_id = v.id
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.is_active = TRUE 
         AND (p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)
         LIMIT 5`,
        [`%${message}%`, `%${message}%`, `%${message}%`]
      );
      productResults = products;
    } catch (error) {
      console.error('Error searching products:', error);
    }

    // Simple intent recognition
    let response = '';
    let intent = 'general';

    // Greetings
    if (userMessage.match(/^(oi|olá|ola|hey|hello|bom dia|boa tarde|boa noite)/i)) {
      response = 'Olá! 👋 Sou o Kompra.ai, assistente virtual do KOMPRAI. Como posso ajudar você hoje?';
      intent = 'greeting';
    }
    // Product search
    else if (userMessage.match(/(quero|preciso|busco|procuro|tem|vende|oferece)/i)) {
      if (productResults.length > 0) {
        response = `Encontrei ${productResults.length} produto(s) relacionado(s):\n\n`;
        productResults.forEach((product, idx) => {
          response += `${idx + 1}. ${product.name} - ${product.store_name}\n`;
          response += `   Preço: R$ ${parseFloat(product.price).toFixed(2)}\n`;
          if (product.description) {
            response += `   ${product.description.substring(0, 100)}...\n`;
          }
          response += '\n';
        });
        response += 'Deseja ver mais detalhes de algum produto?';
      } else {
        // Check knowledge base
        const foundCategory = Object.keys(productKnowledge).find(cat => 
          userMessage.includes(cat)
        );
        
        if (foundCategory) {
          const info = productKnowledge[foundCategory];
          response = `Sobre ${foundCategory}:\n\n`;
          response += `${info.description}\n\n`;
          response += `💰 Preços: ${info.priceRange}\n`;
          response += `⏱️ Tempo de entrega: ${info.deliveryTime}\n`;
          response += `⭐ Populares: ${info.popular}\n\n`;
          response += 'Posso ajudar você a encontrar produtos específicos!';
        } else {
          response = 'Não encontrei produtos específicos, mas posso ajudar! O que você está procurando?';
        }
      }
      intent = 'product_search';
    }
    // Price questions
    else if (userMessage.match(/(preço|quanto custa|valor|barato|caro)/i)) {
      if (productResults.length > 0) {
        response = `Encontrei estes produtos:\n\n`;
        productResults.slice(0, 3).forEach((product) => {
          response += `• ${product.name}: R$ ${parseFloat(product.price).toFixed(2)}\n`;
        });
      } else {
        response = 'Para saber preços específicos, me diga qual produto você está procurando!';
      }
      intent = 'price_inquiry';
    }
    // Delivery questions
    else if (userMessage.match(/(entrega|demora|tempo|quando chega|prazo)/i)) {
      response = '⏱️ Nossos tempos de entrega variam:\n\n';
      response += '• Comida rápida: 20-30 minutos\n';
      response += '• Mercado/Farmácia: 15-45 minutos\n';
      response += '• Bebidas: 20-40 minutos\n';
      response += '• Materiais de construção: 24-72 horas\n\n';
      response += 'O tempo exato aparece no checkout!';
      intent = 'delivery_inquiry';
    }
    // Help
    else if (userMessage.match(/(ajuda|help|como funciona|dúvida)/i)) {
      response = 'Posso ajudar você com:\n\n';
      response += '🔍 Buscar produtos\n';
      response += '💰 Informações de preços\n';
      response += '⏱️ Tempos de entrega\n';
      response += '📦 Categorias disponíveis\n';
      response += '🛒 Processo de compra\n\n';
      response += 'O que você gostaria de saber?';
      intent = 'help';
    }
    // Categories
    else if (userMessage.match(/(categoria|categorias|tipos|o que tem|o que vende)/i)) {
      response = '📦 Temos estas categorias:\n\n';
      response += '• 🍕 Comida (Pizza, Hambúrguer, Sushi, etc.)\n';
      response += '• 🛒 Mercado (Frutas, Verduras, Carnes)\n';
      response += '• 💊 Farmácia (Medicamentos, Higiene)\n';
      response += '• 🍷 Bebidas (Água, Refrigerante, Cerveja)\n';
      response += '• 🔨 Construção (Cimento, Tijolos, Areia)\n';
      response += '• 🔧 Autopeças\n';
      response += '• 🛍️ Acessórios\n\n';
      response += 'Qual categoria te interessa?';
      intent = 'categories';
    }
    // Default
    else {
      response = 'Desculpe, não entendi completamente. Posso ajudar você a:\n\n';
      response += '• Buscar produtos\n';
      response += '• Ver preços\n';
      response += '• Saber sobre entregas\n';
      response += '• Conhecer nossas categorias\n\n';
      response += 'O que você precisa?';
      intent = 'default';
    }

    res.json({
      success: true,
      data: {
        response,
        intent,
        products: productResults,
        suggestions: [
          'Ver produtos',
          'Preços',
          'Tempo de entrega',
          'Categorias'
        ]
      }
    });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

