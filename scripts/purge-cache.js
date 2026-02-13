const https = require('https');

const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const ZONE_ID = 'komprai.app.br'; // Vamos precisar do zone ID real
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN || '';

async function purgeCache() {
  console.log('🧹 Limpando cache do Cloudflare...\n');
  
  // Primeiro, precisamos obter o Zone ID do domínio
  const zoneOptions = {
    hostname: 'api.cloudflare.com',
    path: `/client/v4/zones?name=komprai.app.br`,
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  console.log('⚠️ Para limpar o cache, você precisa:');
  console.log('\n1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/pages/view/frontend-komprai');
  console.log('2. Vá em "Deployments"');
  console.log('3. Clique no deployment mais recente (b312eba2)');
  console.log('4. Clique em "Retry deployment" ou force um novo deploy');
  console.log('\nOU');
  console.log('\n1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID);
  console.log('2. Selecione o domínio "komprai.app.br"');
  console.log('3. Vá em "Caching" → "Configuration"');
  console.log('4. Clique em "Purge Everything"');
  console.log('\n✨ Isso vai forçar o Cloudflare a servir a versão mais recente!');
}

purgeCache();

