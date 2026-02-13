const https = require('https');
const { execSync } = require('child_process');

const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';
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

async function forceUpdate() {
  console.log('🚀 FORÇANDO ATUALIZAÇÃO DO DOMÍNIO CUSTOMIZADO\n');
  
  try {
    // Obter deployment mais recente
    console.log('📋 Buscando deployment mais recente em Production...');
    const output = execSync(`wrangler pages deployment list --project-name ${PROJECT_NAME} --environment production`, { encoding: 'utf-8' });
    const lines = output.split('\n');
    
    let latestDeployment = null;
    for (const line of lines) {
      if (line.includes('Production') && line.includes('main') && line.includes('https://')) {
        const match = line.match(/https:\/\/([a-f0-9]+)\./);
        if (match) {
          latestDeployment = match[1];
          break;
        }
      }
    }
    
    if (!latestDeployment) {
      console.error('❌ Nenhum deployment Production encontrado!');
      return;
    }
    
    console.log(`✅ Deployment mais recente: ${latestDeployment}`);
    console.log(`   URL: https://${latestDeployment}.${PROJECT_NAME}.pages.dev\n`);
    
    // Tentar atualizar o projeto para forçar uso do deployment mais recente
    console.log('🔄 Tentando forçar atualização do projeto...');
    const updateUrl = `/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}`;
    const updateOptions = {
      hostname: 'api.cloudflare.com',
      path: updateUrl,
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
    
    if (updateResponse.status === 200) {
      console.log('✅ Projeto atualizado!');
    } else {
      console.log('⚠️ Resposta:', updateResponse.status);
      console.log('Body:', updateResponse.body);
    }
    
    console.log('\n💡 O domínio customizado DEVERIA usar automaticamente o deployment mais recente em Production.');
    console.log('   Se não está funcionando, pode ser:');
    console.log('   1. Cache do Cloudflare - Limpe novamente (Caching → Purge Everything)');
    console.log('   2. Cache do navegador - Limpe e teste em modo anônimo');
    console.log('   3. O domínio está configurado para usar Preview - Verifique em Settings → Custom domains');
    console.log('\n✨ Deployment mais recente está em:');
    console.log(`   https://${latestDeployment}.${PROJECT_NAME}.pages.dev`);
    console.log('   Teste essa URL para verificar se as correções estão funcionando!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

forceUpdate();

