const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';
const DOMAIN = 'komprai.app.br';

async function configureDomain() {
  console.log('🔧 Configurando domínio customizado para usar Preview deployments...\n');
  
  try {
    // Tentar ler o token OAuth do wrangler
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
      throw new Error('Token não encontrado');
    }
    
    console.log('✅ Token encontrado');
    console.log('⚠️  Token OAuth do wrangler não funciona diretamente com API REST');
    console.log('\n💡 SOLUÇÃO MANUAL - Configure no Dashboard:');
    console.log('\n1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/pages/view/' + PROJECT_NAME);
    console.log('2. Clique em "Settings" (Configurações)');
    console.log('3. Vá em "Custom domains"');
    console.log('4. Clique em "komprai.app.br"');
    console.log('5. Procure por "Environment" ou "Deployment type"');
    console.log('6. Altere de "Production" para "Preview deployments"');
    console.log('7. Selecione branch "main"');
    console.log('8. Salve');
    console.log('\n✨ Depois disso, komprai.app.br funcionará imediatamente!');
    console.log('   Todos os deployments Preview da branch main serão servidos no domínio.');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n💡 CONFIGURE MANUALMENTE NO DASHBOARD:');
    console.log('   https://dash.cloudflare.com/' + ACCOUNT_ID + '/pages/view/' + PROJECT_NAME);
    console.log('   → Settings → Custom domains → komprai.app.br');
    console.log('   → Altere para usar "Preview deployments" da branch "main"');
  }
}

configureDomain();

