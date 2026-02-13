-- SEED DATA para KOMPRAI D1 Database

-- Inserir Categorias
INSERT OR IGNORE INTO categories (id, name, slug, description, icon, is_active, sort_order) VALUES
('cat-1', 'Mercado', 'mercado', 'Produtos de supermercado e mercearia', '🛒', 1, 1),
('cat-2', 'Comida', 'comida', 'Restaurantes e delivery de comida', '🍔', 1, 2),
('cat-3', 'Farmácia', 'farmacia', 'Medicamentos e produtos de saúde', '💊', 1, 3),
('cat-4', 'Bebidas', 'bebidas', 'Bebidas alcoólicas e não alcoólicas', '🍺', 1, 4),
('cat-5', 'Pet Shop', 'pet-shop', 'Produtos para animais de estimação', '🐾', 1, 5),
('cat-6', 'Eletrônicos', 'eletronicos', 'Eletrônicos e acessórios', '📱', 1, 6),
('cat-7', 'Moda', 'moda', 'Roupas e acessórios', '👗', 1, 7),
('cat-8', 'Casa', 'casa', 'Produtos para casa e decoração', '🏠', 1, 8),
('cat-9', 'Beleza', 'beleza', 'Cosméticos e produtos de beleza', '💄', 1, 9);

-- Inserir Usuário Admin
INSERT OR IGNORE INTO users (id, email, phone, password_hash, name, role, email_verified, phone_verified, is_active) VALUES
('admin-1', 'admin@komprai.app.br', '+5511999999999', '$2a$10$YourHashedPasswordHere', 'Admin KOMPRAI', 'admin', 1, 1, 1);

-- Inserir Vendedor de Exemplo
INSERT OR IGNORE INTO users (id, email, phone, password_hash, name, role, email_verified, phone_verified, is_active) VALUES
('vendor-1', 'vendedor@komprai.app.br', '+5511988888888', '$2a$10$YourHashedPasswordHere', 'Vendedor Teste', 'vendor', 1, 1, 1);

INSERT OR IGNORE INTO vendors (id, user_id, store_name, cnpj, legal_name, description, category_id, status, subscription_plan, commission_rate) VALUES
('vend-1', 'vendor-1', 'Mercado do Bairro', '12345678000190', 'Mercado do Bairro LTDA', 'Seu mercado de bairro com os melhores preços', 'cat-1', 'approved', 'gold', 2.5);

-- Inserir Produtos de Exemplo
INSERT OR IGNORE INTO products (id, vendor_id, category_id, name, description, price, original_price, stock, is_active, is_featured) VALUES
('prod-1', 'vend-1', 'cat-1', 'Arroz Branco 5kg', 'Arroz branco tipo 1, pacote de 5kg', 25.90, 29.90, 100, 1, 1),
('prod-2', 'vend-1', 'cat-1', 'Feijão Preto 1kg', 'Feijão preto tipo 1, pacote de 1kg', 8.50, 10.00, 150, 1, 1),
('prod-3', 'vend-1', 'cat-1', 'Óleo de Soja 900ml', 'Óleo de soja refinado', 6.90, 7.50, 200, 1, 0),
('prod-4', 'vend-1', 'cat-1', 'Açúcar Cristal 1kg', 'Açúcar cristal refinado', 4.50, 5.00, 180, 1, 0),
('prod-5', 'vend-1', 'cat-1', 'Café Torrado 500g', 'Café torrado e moído', 12.90, 14.90, 80, 1, 1),
('prod-6', 'vend-1', 'cat-1', 'Leite Integral 1L', 'Leite integral UHT', 4.20, 4.50, 120, 1, 0),
('prod-7', 'vend-1', 'cat-1', 'Macarrão Espaguete 500g', 'Macarrão tipo espaguete', 3.80, 4.20, 150, 1, 0),
('prod-8', 'vend-1', 'cat-1', 'Molho de Tomate 340g', 'Molho de tomate tradicional', 2.90, 3.50, 200, 1, 0);
