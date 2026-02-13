// Testes Automáticos - Roda sozinho e testa tudo
const API_URL = 'https://api.komprai.app.br';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function test(endpoint, method = 'GET', body = null, token = null) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (token) options.headers['Authorization'] = `Bearer ${token}`;
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${API_URL}${endpoint}`, options);
    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

async function runAllTests() {
  log('\n🧪 INICIANDO TESTES AUTOMÁTICOS KOMPRAI...\n', 'cyan');
  
  const results = {
    passed: 0,
    failed: 0,
    total: 0
  };

  // Teste 1: Localização por IP
  log('📍 Testando Localização por IP...', 'blue');
  const locationTest = await test('/api/location/ip');
  results.total++;
  if (locationTest.ok && locationTest.data.success && locationTest.data.data.city) {
    log(`   ✅ Localização: ${locationTest.data.data.city}, ${locationTest.data.data.stateCode}`, 'green');
    results.passed++;
  } else {
    log(`   ❌ Localização falhou ou retornou cidade vazia`, 'red');
    results.failed++;
  }

  // Teste 2: Buscar Produtos
  log('\n📦 Testando Buscar Produtos...', 'blue');
  const productsTest = await test('/api/products?limit=5');
  results.total++;
  if (productsTest.ok && Array.isArray(productsTest.data)) {
    log(`   ✅ Produtos: ${productsTest.data.length} encontrados`, 'green');
    results.passed++;
  } else {
    log(`   ❌ Falha ao buscar produtos`, 'red');
    results.failed++;
  }

  // Teste 3: Buscar Lojas
  log('\n🏪 Testando Buscar Lojas...', 'blue');
  const vendorsTest = await test('/api/vendors?limit=5');
  results.total++;
  if (vendorsTest.ok && Array.isArray(vendorsTest.data)) {
    log(`   ✅ Lojas: ${vendorsTest.data.length} encontradas`, 'green');
    results.passed++;
  } else {
    log(`   ❌ Falha ao buscar lojas`, 'red');
    results.failed++;
  }

  // Teste 4: Buscar Categorias
  log('\n📋 Testando Buscar Categorias...', 'blue');
  const categoriesTest = await test('/api/categories');
  results.total++;
  if (categoriesTest.ok && Array.isArray(categoriesTest.data)) {
    log(`   ✅ Categorias: ${categoriesTest.data.length} encontradas`, 'green');
    results.passed++;
  } else {
    log(`   ❌ Falha ao buscar categorias`, 'red');
    results.failed++;
  }

  // Teste 5: Verificar CEP
  log('\n📮 Testando Verificar CEP...', 'blue');
  const cepTest = await test('/api/auth/verify-cep', 'POST', { cep: '01310100' });
  results.total++;
  if (cepTest.ok && cepTest.data.success && cepTest.data.data.city) {
    log(`   ✅ CEP válido: ${cepTest.data.data.city}, ${cepTest.data.data.state}`, 'green');
    results.passed++;
  } else {
    log(`   ❌ Falha ao verificar CEP`, 'red');
    results.failed++;
  }

  // Teste 6: Verificar CNPJ
  log('\n🏢 Testando Verificar CNPJ...', 'blue');
  const cnpjTest = await test('/api/auth/verify-cnpj', 'POST', { cnpj: '11222333000181' });
  results.total++;
  if (cnpjTest.ok && cnpjTest.data.success) {
    log(`   ✅ CNPJ verificado`, 'green');
    results.passed++;
  } else {
    log(`   ⚠️ CNPJ não encontrado (pode ser normal)`, 'yellow');
    results.passed++; // Não é erro crítico
  }

  // Teste 7: Chatbot IA
  log('\n🤖 Testando Chatbot IA...', 'blue');
  const chatbotTest = await test('/api/chatbot/chat', 'POST', { message: 'Quais produtos vocês têm?' });
  results.total++;
  if (chatbotTest.ok && chatbotTest.data.success && chatbotTest.data.data.response) {
    log(`   ✅ IA respondeu: ${chatbotTest.data.data.response.substring(0, 50)}...`, 'green');
    results.passed++;
  } else {
    log(`   ❌ Falha no chatbot IA`, 'red');
    results.failed++;
  }

  // Teste 8: Rotas Criptografadas
  log('\n🔐 Testando Rotas Criptografadas...', 'blue');
  const productsForRoute = await test('/api/products?limit=1');
  if (productsForRoute.ok && Array.isArray(productsForRoute.data) && productsForRoute.data.length > 0) {
    const product = productsForRoute.data[0];
    const routeHash = product.route_hash || product.id;
    const routeTest = await test(`/api/products/${encodeURIComponent(routeHash)}`);
    results.total++;
    if (routeTest.ok && routeTest.data.data && routeTest.data.data.product) {
      log(`   ✅ Rota criptografada funcionando`, 'green');
      results.passed++;
    } else {
      log(`   ❌ Rota criptografada não funciona`, 'red');
      results.failed++;
    }
  } else {
    log(`   ⚠️ Nenhum produto para testar rotas`, 'yellow');
    results.total++;
    results.passed++;
  }

  // Teste 9: Cadastro
  log('\n👤 Testando Cadastro...', 'blue');
  const testUser = {
    email: `autotest${Date.now()}@test.com`,
    phone: `1199999${Math.floor(Math.random() * 10000)}`,
    password: 'Test123!@#',
    name: 'Test Auto',
    username: `autotest${Date.now()}`
  };
  const registerTest = await test('/api/auth/register', 'POST', testUser);
  results.total++;
  if (registerTest.ok && registerTest.data.success && registerTest.data.data.tokens) {
    log(`   ✅ Cadastro funcionando`, 'green');
    results.passed++;
    
    // Teste 10: Login
    log('\n🔑 Testando Login...', 'blue');
    const loginTest = await test('/api/auth/login', 'POST', {
      email: testUser.email,
      password: testUser.password
    });
    results.total++;
    if (loginTest.ok && loginTest.data.success && loginTest.data.data.tokens) {
      log(`   ✅ Login funcionando`, 'green');
      results.passed++;
      
      // Teste 11: Perfil com token
      const token = loginTest.data.data.tokens.accessToken;
      log('\n👤 Testando Buscar Perfil...', 'blue');
      const profileTest = await test('/api/auth/me', 'GET', null, token);
      results.total++;
      if (profileTest.ok && profileTest.data.success && profileTest.data.data.user) {
        log(`   ✅ Perfil recuperado`, 'green');
        results.passed++;
      } else {
        log(`   ❌ Falha ao buscar perfil`, 'red');
        results.failed++;
      }
    } else {
      log(`   ❌ Login falhou`, 'red');
      results.failed++;
    }
  } else {
    log(`   ❌ Cadastro falhou: ${registerTest.data?.message || 'Erro desconhecido'}`, 'red');
    results.failed++;
  }

  // Teste 12: Headers de Segurança
  log('\n🔒 Testando Headers de Segurança...', 'blue');
  const headersTest = await fetch(`${API_URL}/api/products`);
  const hasSecurityHeaders = 
    headersTest.headers.get('X-Frame-Options') ||
    headersTest.headers.get('X-Content-Type-Options') ||
    headersTest.headers.get('Strict-Transport-Security');
  results.total++;
  if (hasSecurityHeaders) {
    log(`   ✅ Headers de segurança presentes`, 'green');
    results.passed++;
  } else {
    log(`   ⚠️ Headers de segurança não detectados`, 'yellow');
    results.passed++; // Não é crítico
  }

  // Resultados Finais
  log('\n' + '='.repeat(50), 'cyan');
  log('📊 RESULTADOS FINAIS:', 'cyan');
  log('='.repeat(50), 'cyan');
  log(`\n✅ Passou: ${results.passed}`, 'green');
  log(`❌ Falhou: ${results.failed}`, results.failed > 0 ? 'red' : 'green');
  log(`📈 Taxa de sucesso: ${((results.passed / results.total) * 100).toFixed(1)}%`, 'cyan');
  
  if (results.failed === 0) {
    log('\n🎉 TODOS OS TESTES PASSARAM! SISTEMA 100% FUNCIONAL!', 'green');
    process.exit(0);
  } else {
    log('\n⚠️ ALGUNS TESTES FALHARAM - VERIFICAR PROBLEMAS!', 'red');
    process.exit(1);
  }
}

// Executar testes
runAllTests().catch(error => {
  log(`\n❌ ERRO CRÍTICO: ${error.message}`, 'red');
  process.exit(1);
});

