const https = require('https');
const { execSync } = require('child_process');

const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';
const DOMAIN = 'komprai.app.br';
const API_TOKEN = '-eKpHxWyasSsTZnepPbN2VvEfZajzrTgsIdVj_oR';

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

async function forceDomainDeployment() {
  console.log('🚀 FORÇANDO DOMÍNIO CUSTOMIZADO A USAR DEPLOYMENT MAIS RECENTE\n');
  
  try {
    // Obter deployment mais recente
    const output = execSync(`wrangler pages deployment list --project-name ${PROJECT_NAME} --environment production`, { encoding: 'utf-8' });
    const lines = output.split('\n');
    
    let latestDeploymentId = null;
    for (const line of lines) {
      if (line.includes('Production') && line.includes('main') && line.includes('https://')) {
        const match = line.match(/https:\/\/([a-f0-9]+)\./);
        if (match) {
          latestDeploymentId = match[1];
          break;
        }
      }
    }
    
    if (!latestDeploymentId) {
      console.error('❌ Nenhum deployment Production encontrado!');
      return;
    }
    
    console.log(`✅ Deployment mais recente: ${latestDeploymentId}\n`);
    
    // Listar domínios customizados
    console.log('📋 Verificando configuração do domínio customizado...');
    const domainsUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains`;
    const domainsOptions = {
      hostname: 'api.cloudflare.com',
      path: domainsUrl,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };
    
    const domainsResponse = await makeRequest(domainsOptions);
    
    if (domainsResponse.status === 200 && domainsResponse.data && domainsResponse.data.result) {
      const domain = domainsResponse.data.result.find(d => d.domain === DOMAIN);
      
      if (domain) {
        console.log(`✅ Domínio ${DOMAIN} encontrado!`);
        console.log(`   Environment: ${domain.environment || 'N/A'}`);
        console.log(`   Branch: ${domain.branch || 'N/A'}\n`);
        
        // Tentar atualizar o domínio para usar Production
        console.log('🔄 Tentando atualizar domínio para usar Production...');
        const updateDomainUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains/${domain.id}`;
        const updateDomainOptions = {
          hostname: 'api.cloudflare.com',
          path: updateDomainUrl,
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${API_TOKEN}`,
            'Content-Type': 'application/json'
          }
        };
        
        const updateDomainData = {
          environment: 'production',
          branch: 'main'
        };
        
        const updateResponse = await makeRequest(updateDomainOptions, updateDomainData);
        
        if (updateResponse.status === 200) {
          console.log('✅ Domínio atualizado com sucesso!');
          console.log('✨ Aguarde 1-2 minutos e acesse: https://komprai.app.br');
        } else {
          console.log('⚠️ Não foi possível atualizar via API:', updateResponse.status);
          console.log('Body:', updateResponse.body);
          console.log('\n💡 Atualize manualmente no dashboard:');
          console.log(`   https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}`);
          console.log('   → Settings → Custom domains → komprai.app.br');
          console.log('   → Altere para "Production" e branch "main"');
        }
      } else {
        console.log(`⚠️ Domínio ${DOMAIN} não encontrado na lista`);
      }
    } else {
      console.log('⚠️ Não foi possível listar domínios:', domainsResponse.status);
      console.log('Body:', domainsResponse.body);
    }
    
    console.log('\n✨ Deployment mais recente está disponível em:');
    console.log(`   https://${latestDeploymentId}.${PROJECT_NAME}.pages.dev`);
    console.log('   Teste essa URL para verificar se as correções estão funcionando!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

forceDomainDeployment();

