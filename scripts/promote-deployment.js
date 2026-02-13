const { execSync } = require('child_process');
const https = require('https');

const DEPLOYMENT_ID = '79cd1a84-3d5e-4db3-8885-48c6bdb31db5';
const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';

// Obter token do wrangler
function getWranglerToken() {
  try {
    const output = execSync('wrangler whoami', { encoding: 'utf-8' });
    // O token está no ambiente, wrangler usa OAuth
    // Precisamos usar a API do Cloudflare diretamente
    return null; // OAuth token não é acessível assim
  } catch (error) {
    return null;
  }
}

console.log('🚀 PROMOVENDO DEPLOYMENT PARA PRODUÇÃO');
console.log('=====================================');
console.log(`Deployment ID: ${DEPLOYMENT_ID}`);
console.log(`Project: ${PROJECT_NAME}`);
console.log(`Account ID: ${ACCOUNT_ID}`);
console.log('\n📋 INSTRUÇÕES PARA PROMOVER MANUALMENTE:');
console.log('\n1. Abra este link no navegador:');
console.log(`   https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}/${DEPLOYMENT_ID}`);
console.log('\n2. Na página do deployment, procure por:');
console.log('   - "Promote to production" (botão)');
console.log('   - Ou "Production" tab');
console.log('\n3. Clique em "Promote to production"');
console.log('\n✨ Depois disso, aguarde 1-2 minutos e acesse:');
console.log('   https://komprai.app.br');
console.log('\n💡 O deployment está funcionando em Preview:');
console.log(`   https://79cd1a84.${PROJECT_NAME}.pages.dev ✅`);
console.log('\n⚠️  O domínio customizado komprai.app.br só funcionará');
console.log('   depois que o deployment for promovido para Production.');

