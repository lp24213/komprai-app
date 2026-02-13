const https = require('https');

const API_TOKEN = '-eKpHxWyasSsTZnepPbN2VvEfZajzrTgsIdVj_oR';
const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';
const DOMAIN = 'komprai.app.br';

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

async function configureDomain() {
  console.log('🚀 Configurando domínio customizado via API...\n');

  // Primeiro, verificar o token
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

  // Listar domínios customizados
  console.log('📋 Listando domínios customizados...');
  const listUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains`;
  const listOptions = {
    hostname: 'api.cloudflare.com',
    path: listUrl,
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  try {
    const listResponse = await makeRequest(listOptions);
    console.log('Domínios:', JSON.stringify(listResponse.body, null, 2));
    
    // Tentar atualizar o domínio para Preview
    console.log('\n🔧 Tentando configurar domínio para Preview deployments...');
    
    // A API do Cloudflare Pages pode não permitir atualizar via API
    // Mas vamos tentar atualizar a branch de produção
    const updateBranchUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}`;
    const updateOptions = {
      hostname: 'api.cloudflare.com',
      path: updateBranchUrl,
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };

    const updateData = {
      production_branch: 'main'
    };

    const updateResponse = await makeRequest(updateOptions, updateData);
    
    if (updateResponse.status === 200 || updateResponse.status === 201) {
      console.log('✅ Branch de produção atualizada para "main"!\n');
      console.log('✨ Aguarde 1-2 minutos e acesse: https://komprai.app.br');
    } else {
      console.log('⚠️ Resposta:', updateResponse.status);
      console.log('Body:', updateResponse.body);
      
      // Promover o deployment mais recente
      console.log('\n🔄 Tentando promover deployment mais recente...');
      const deploymentsUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/deployments`;
      const deploymentsOptions = {
        hostname: 'api.cloudflare.com',
        path: deploymentsUrl,
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      };

      const deploymentsResponse = await makeRequest(deploymentsOptions);
      if (deploymentsResponse.data && deploymentsResponse.data.result) {
        const previewDeployments = deploymentsResponse.data.result.filter(d => d.environment === 'preview');
        if (previewDeployments.length > 0) {
          const latestDeploy = previewDeployments[0];
          console.log(`✅ Deployment encontrado: ${latestDeploy.id}`);
          console.log(`✨ URL: https://${latestDeploy.id.slice(0,8)}.${PROJECT_NAME}.pages.dev`);
        }
      }
      
      console.log('\n💡 O domínio pode precisar ser configurado manualmente no dashboard.');
      console.log(`   Acesse: https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}`);
      console.log('   → Settings → Custom domains → komprai.app.br');
      console.log('   → Configure para "Preview deployments" da branch "main"');
    }
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

configureDomain();

