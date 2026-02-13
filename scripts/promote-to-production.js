const https = require('https');

// Obter o deployment ID mais recente e promover para produção
async function promoteDeployment() {
  const projectName = 'frontend-komprai';
  
  // Primeiro, obter o deployment ID mais recente via wrangler
  const { execSync } = require('child_process');
  
  try {
    console.log('🔍 Buscando deployment mais recente...');
    const output = execSync(`wrangler pages deployment list --project-name ${projectName} --json`, { encoding: 'utf-8' });
    const lines = output.trim().split('\n').filter(line => line.trim());
    
    // Encontrar o primeiro deployment preview
    let deploymentId = null;
    for (const line of lines) {
      try {
        const data = JSON.parse(line);
        if (data.Environment === 'Preview' && data.Id) {
          deploymentId = data.Id;
          console.log(`✅ Deployment Preview encontrado: ${deploymentId}`);
          break;
        }
      } catch (e) {
        // Ignorar linhas que não são JSON
      }
    }
    
    if (!deploymentId) {
      console.error('❌ Nenhum deployment Preview encontrado!');
      process.exit(1);
    }
    
    console.log(`\n🚀 Promovendo deployment ${deploymentId} para produção...`);
    console.log('📝 Nota: Use o dashboard do Cloudflare para promover manualmente:');
    console.log(`   https://dash.cloudflare.com/00d72b2db0c988d8de0db5442b8d6450/pages/view/${projectName}`);
    console.log('\n✨ Deployment pronto para ser promovido no dashboard!');
    console.log(`   Deployment URL: https://${deploymentId.slice(0,8)}.${projectName}.pages.dev`);
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n💡 SOLUÇÃO MANUAL:');
    console.log('1. Acesse: https://dash.cloudflare.com/00d72b2db0c988d8de0db5442b8d6450/pages/view/frontend-komprai');
    console.log('2. Vá em "Deployments"');
    console.log('3. Encontre o deployment mais recente (Preview)');
    console.log('4. Clique em "Promote to production"');
    console.log('\n✨ Depois disso, komprai.app.br funcionará!');
    process.exit(1);
  }
}

promoteDeployment();

