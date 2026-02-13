const https = require('https');

// Configurações
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN || '-eKpHxWyasSsTZnepPbN2VvEfZajzrTgsIdVj_oR';
const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const ZONE_ID = process.env.CLOUDFLARE_ZONE_ID || ''; // Precisa buscar
const WORKER_NAME = 'backend-komprai';
const DOMAIN = 'api.komprai.app.br';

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

async function getZoneId() {
  console.log('🔍 Buscando Zone ID para komprai.app.br...\n');
  
  const options = {
    hostname: 'api.cloudflare.com',
    path: '/client/v4/zones?name=komprai.app.br',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  try {
    const response = await makeRequest(options);
    if (response.data && response.data.result && response.data.result.length > 0) {
      return response.data.result[0].id;
    }
    throw new Error('Zone não encontrada');
  } catch (error) {
    console.error('❌ Erro ao buscar Zone ID:', error.message);
    return null;
  }
}

async function configureDomain() {
  console.log('🚀 Configurando domínio api.komprai.app.br para o Worker...\n');

  // Verificar token
  console.log('✅ Verificando token...');
  const verifyOptions = {
    hostname: 'api.cloudflare.com',
    path: '/client/v4/user/tokens/verify',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  try {
    const verifyResponse = await makeRequest(verifyOptions);
    if (verifyResponse.status === 200 && verifyResponse.data && verifyResponse.data.success) {
      console.log('✅ Token válido!\n');
    } else {
      console.error('❌ Token inválido:', verifyResponse.body);
      return;
    }
  } catch (error) {
    console.error('❌ Erro ao verificar token:', error.message);
    return;
  }

  // Buscar Zone ID
  const zoneId = await getZoneId();
  if (!zoneId) {
    console.error('❌ Não foi possível obter Zone ID. Configure manualmente no Dashboard.');
    console.log('\n💡 Configure manualmente:');
    console.log('   1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/workers/routes');
    console.log('   2. Clique em "Add route"');
    console.log('   3. Pattern: api.komprai.app.br/*');
    console.log('   4. Worker: backend-komprai');
    console.log('   5. Zone: komprai.app.br');
    return;
  }

  console.log(`✅ Zone ID encontrado: ${zoneId}\n`);

  // Verificar se a rota já existe
  console.log('📋 Verificando rotas existentes...');
  const listRoutesOptions = {
    hostname: 'api.cloudflare.com',
    path: `/client/v4/zones/${zoneId}/workers/routes`,
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  try {
    const listResponse = await makeRequest(listRoutesOptions);
    if (listResponse.data && listResponse.data.result) {
      const existingRoute = listResponse.data.result.find(r => 
        r.pattern === `${DOMAIN}/*` || r.pattern === DOMAIN
      );
      if (existingRoute) {
        console.log('✅ Rota já existe!');
        console.log(`   Pattern: ${existingRoute.pattern}`);
        console.log(`   Script: ${existingRoute.script || 'N/A'}`);
        return;
      }
    }
  } catch (error) {
    console.log('⚠️ Não foi possível listar rotas existentes');
  }

  // Criar rota via API (Workers Routes API)
  console.log(`🔧 Criando rota para ${DOMAIN}...`);
  const routeOptions = {
    hostname: 'api.cloudflare.com',
    path: `/client/v4/zones/${zoneId}/workers/routes`,
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  const routeData = {
    pattern: `${DOMAIN}/*`,
    script: WORKER_NAME
  };

  try {
    const routeResponse = await makeRequest(routeOptions, routeData);
    
    if (routeResponse.status === 200 || routeResponse.status === 201) {
      console.log('✅ Rota criada com sucesso!');
      console.log(`✨ ${DOMAIN} agora aponta para ${WORKER_NAME}`);
      console.log('\n⏳ Aguarde 1-2 minutos para propagação DNS...');
    } else {
      console.log('⚠️ Resposta da API:', routeResponse.status);
      console.log('Body:', routeResponse.body);
      
      // Tentar método alternativo - Custom Domain
      console.log('\n🔄 Tentando método alternativo (Custom Domain)...');
      const customDomainOptions = {
        hostname: 'api.cloudflare.com',
        path: `/client/v4/accounts/${ACCOUNT_ID}/workers/services/${WORKER_NAME}/environments/production/routes`,
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      };

      const customDomainData = {
        pattern: `${DOMAIN}/*`,
        zone_id: zoneId
      };

      const customDomainResponse = await makeRequest(customDomainOptions, customDomainData);
      if (customDomainResponse.status === 200 || customDomainResponse.status === 201) {
        console.log('✅ Rota configurada via Custom Domain!');
      } else {
        console.log('\n💡 Configure manualmente no Dashboard:');
        console.log('   1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/workers/routes');
        console.log('   2. Clique em "Add route"');
        console.log('   3. Pattern: api.komprai.app.br/*');
        console.log('   4. Worker: backend-komprai');
        console.log('   5. Zone: komprai.app.br');
      }
    }
  } catch (error) {
    console.error('❌ Erro ao criar rota:', error.message);
    console.log('\n💡 Configure manualmente no Dashboard:');
    console.log('   1. Acesse: https://dash.cloudflare.com/' + ACCOUNT_ID + '/workers/routes');
    console.log('   2. Clique em "Add route"');
    console.log('   3. Pattern: api.komprai.app.br/*');
    console.log('   4. Worker: backend-komprai');
    console.log('   5. Zone: komprai.app.br');
  }
}

configureDomain();

