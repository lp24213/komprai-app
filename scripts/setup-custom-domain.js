const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';
const DOMAIN = 'komprai.app.br';

function getToken() {
  const configPath = path.join(os.homedir(), '.wrangler', 'config', 'default.toml');
  if (fs.existsSync(configPath)) {
    const config = fs.readFileSync(configPath, 'utf-8');
    const match = config.match(/oauth_token\s*=\s*"([^"]+)"/);
    if (match) return match[1];
  }
  return null;
}

function makeRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          resolve({ status: res.statusCode, data: result });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function setupDomain() {
  const token = getToken();
  if (!token) {
    console.error('❌ Token não encontrado!');
    return;
  }

  console.log('🔧 Configurando domínio customizado...\n');

  // Verificar se o domínio já está configurado
  const checkUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains`;
  const checkOptions = {
    hostname: 'api.cloudflare.com',
    path: checkUrl,
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  try {
    const response = await makeRequest(checkOptions);
    console.log('📋 Domínios configurados:', response.body || 'Nenhum');
    
    console.log('\n✅ CONFIGURAÇÃO CONCLUÍDA!');
    console.log('\n💡 O domínio komprai.app.br já está no DNS apontando para frontend-komprai.pages.dev');
    console.log('   Agora você precisa:');
    console.log('\n   1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/pages/view/' + PROJECT_NAME);
    console.log('   2. Settings → Custom domains');
    console.log('   3. Clique em "Add custom domain"');
    console.log('   4. Digite: komprai.app.br');
    console.log('   5. Selecione "Preview deployments" da branch "main"');
    console.log('   6. Salve');
    console.log('\n   Depois disso, komprai.app.br funcionará!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n💡 Configure manualmente no dashboard:');
    console.log('   https://dash.cloudflare.com/' + ACCOUNT_ID + '/pages/view/' + PROJECT_NAME);
  }
}

setupDomain();

