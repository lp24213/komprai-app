const https = require('https');
const { execSync } = require('child_process');

const ACCOUNT_ID = '00d72b2db0c988d8de0db5442b8d6450';
const PROJECT_NAME = 'frontend-komprai';

async function forceUpdate() {
  console.log('🚀 FORÇANDO ATUALIZAÇÃO DO DOMÍNIO CUSTOMIZADO\n');
  
  try {
    // Obter o deployment mais recente
    console.log('📋 Buscando deployment mais recente...');
    const output = execSync(`wrangler pages deployment list --project-name ${PROJECT_NAME} --environment production --json`, { encoding: 'utf-8' });
    const lines = output.trim().split('\n').filter(line => line.trim());
    
    let latestDeployment = null;
    for (const line of lines) {
      try {
        const data = JSON.parse(line);
        if (data.Environment === 'Production' && data.Branch === 'main') {
          latestDeployment = data;
          break;
        }
      } catch (e) {
        // Ignorar linhas inválidas
      }
    }
    
    if (!latestDeployment) {
      console.error('❌ Nenhum deployment Production encontrado!');
      return;
    }
    
    console.log(`✅ Deployment encontrado: ${latestDeployment.Id}`);
    console.log(`   URL: ${latestDeployment.Deployment}`);
    console.log(`   Status: ${latestDeployment.Status}`);
    
    console.log('\n⚠️  O Cloudflare Pages NÃO permite alterar o domínio customizado via API.');
    console.log('   O domínio customizado usa automaticamente o deployment mais recente da branch "main" em Production.');
    console.log('\n💡 SOLUÇÃO:');
    console.log('   1. O deployment mais recente JÁ está em Production');
    console.log('   2. O domínio customizado DEVERIA estar usando ele automaticamente');
    console.log('   3. Se não está, pode ser cache do Cloudflare ou do navegador');
    console.log('\n🔧 AÇÕES NECESSÁRIAS:');
    console.log('   1. Limpe o cache do Cloudflare novamente (Caching → Purge Everything)');
    console.log('   2. Limpe o cache do navegador (Ctrl+Shift+Delete)');
    console.log('   3. Teste em modo anônimo');
    console.log('   4. Aguarde 2-3 minutos para propagação');
    console.log('\n✨ Se ainda não funcionar, o problema pode ser:');
    console.log('   - O domínio customizado está configurado para usar um deployment específico antigo');
    console.log('   - Nesse caso, precisa alterar manualmente no dashboard:');
    console.log(`   https://dash.cloudflare.com/${ACCOUNT_ID}/pages/view/${PROJECT_NAME}`);
    console.log('   → Settings → Custom domains → komprai.app.br');
    console.log('   → Verificar se está usando "Production" ou "Preview deployments"');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

forceUpdate();

