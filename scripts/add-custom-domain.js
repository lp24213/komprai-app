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

async function addCustomDomain() {
  const token = getToken();
  if (!token) {
    console.error('❌ Token não encontrado!');
    process.exit(1);
  }

  console.log('🔧 Adicionando domínio customizado via API...\n');

  const apiUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains`;
  
  const domainData = {
    domain: DOMAIN,
    environment: 'preview', // Usar preview deployments
    branch: 'main'
  };

  const options = {
    hostname: 'api.cloudflare.com',
    port: 443,
    path: apiUrl,
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  try {
    console.log(`📤 Adicionando ${DOMAIN} ao projeto ${PROJECT_NAME}...`);
    const response = await makeRequest(options, domainData);
    
    if (response.status === 200 || response.status === 201) {
      console.log('✅ Domínio customizado adicionado com sucesso!');
      console.log('✨ Aguarde 1-2 minutos e acesse: https://komprai.app.br');
    } else {
      console.log('⚠️ Resposta da API:', response.status);
      console.log('Resposta:', response.body);
      
      if (response.body && response.body.includes('already')) {
        console.log('✅ O domínio já está configurado!');
      } else {
        console.log('\n💡 Tente adicionar manualmente no dashboard:');
        console.log(`   https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}`);
        console.log('   → Settings → Custom domains → Add custom domain');
      }
    }
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n💡 Adicione manualmente no dashboard:');
    console.log(`   https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}`);
    console.log('   → Settings → Custom domains → Add custom domain');
  }
}

addCustomDomain();

