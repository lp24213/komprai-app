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
          resolve({ status: res.statusCode, data: result, body });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function updateDomain() {
  const token = getToken();
  if (!token) {
    console.error('❌ Token não encontrado!');
    process.exit(1);
  }

  console.log('🔧 Atualizando configuração do domínio customizado...\n');

  // Primeiro, listar domínios para obter o ID
  const listUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains`;
  const listOptions = {
    hostname: 'api.cloudflare.com',
    path: listUrl,
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  try {
    const listResponse = await makeRequest(listOptions);
    console.log('📋 Domínios encontrados:', JSON.stringify(listResponse.body, null, 2));
    
    console.log('\n⚠️ A API do Cloudflare Pages não permite alterar o environment via API.');
    console.log('💡 Você precisa alterar manualmente no dashboard:');
    console.log(`\n   1. https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}`);
    console.log('   2. Settings → Custom domains → komprai.app.br');
    console.log('   3. Altere "Environment" de "Production" para "Preview deployments"');
    console.log('   4. Selecione branch "main"');
    console.log('   5. Salve');
    console.log('\n✨ Depois disso, komprai.app.br funcionará!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n💡 Configure manualmente no dashboard:');
    console.log(`   https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}`);
  }
}

updateDomain();

