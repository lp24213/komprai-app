const https = require('https');
const { execSync } = require('child_process');

const DEPLOYMENT_ID = '79cd1a84-3d5e-4db3-8885-48c6bdb31db5';
const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';

async function promoteDeployment() {
  try {
    // Tentar obter o token de API do wrangler
    // O wrangler salva o token em ~/.wrangler/config/default.toml
    const os = require('os');
    const fs = require('fs');
    const path = require('path');
    
    const configPath = path.join(os.homedir(), '.wrangler', 'config', 'default.toml');
    let apiToken = null;
    
    if (fs.existsSync(configPath)) {
      const config = fs.readFileSync(configPath, 'utf-8');
      const tokenMatch = config.match(/oauth_token\s*=\s*"([^"]+)"/);
      if (tokenMatch) {
        apiToken = tokenMatch[1];
      }
    }
    
    if (!apiToken) {
      // Tentar usar variável de ambiente
      apiToken = process.env.CLOUDFLARE_API_TOKEN;
    }
    
    if (!apiToken) {
      console.error('❌ Token de API não encontrado!');
      console.log('\n💡 SOLUÇÃO: Configure o domínio customizado para usar Preview deployments');
      console.log('   Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/pages/view/' + PROJECT_NAME);
      console.log('   → Settings → Custom domains → komprai.app.br');
      console.log('   → Configure para usar "Preview deployments" da branch "main"');
      process.exit(1);
    }
    
    const apiUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/deployments/${DEPLOYMENT_ID}`;
    
    const data = JSON.stringify({
      environment: 'production'
    });
    
    const options = {
      hostname: 'api.cloudflare.com',
      port: 443,
      path: apiUrl,
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };
    
    return new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          try {
            const result = JSON.parse(body);
            if (result.success) {
              console.log('✅ Deployment promovido para produção!');
              console.log('✨ Aguarde 1-2 minutos e acesse: https://komprai.app.br');
              resolve(result);
            } else {
              console.error('❌ Erro ao promover:', result.errors);
              reject(new Error(JSON.stringify(result.errors)));
            }
          } catch (e) {
            console.error('❌ Erro ao processar resposta:', body);
            reject(e);
          }
        });
      });
      
      req.on('error', (e) => {
        console.error('❌ Erro na requisição:', e.message);
        reject(e);
      });
      
      req.write(data);
      req.end();
    });
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n💡 SOLUÇÃO ALTERNATIVA - Configure o domínio customizado:');
    console.log('   1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/pages/view/' + PROJECT_NAME);
    console.log('   2. Settings → Custom domains');
    console.log('   3. Edite komprai.app.br');
    console.log('   4. Configure para "Preview deployments" da branch "main"');
    console.log('   5. Salve');
    console.log('\n✨ Depois disso, komprai.app.br funcionará com os deployments Preview!');
    process.exit(1);
  }
}

promoteDeployment();

