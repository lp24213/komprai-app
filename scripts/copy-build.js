const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, '..', '.vercel', 'output', 'static');
const destDir = path.join(__dirname, '..', 'dist');

// Função para copiar diretório recursivamente
function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Limpar diretório de destino se existir
if (fs.existsSync(destDir)) {
  fs.rmSync(destDir, { recursive: true, force: true });
}

// Copiar arquivos
if (fs.existsSync(sourceDir)) {
  console.log(`Copiando arquivos de ${sourceDir} para ${destDir}...`);
  copyDir(sourceDir, destDir);
  console.log('✅ Arquivos copiados com sucesso!');
} else {
  console.error(`❌ Diretório de origem não encontrado: ${sourceDir}`);
  console.error('Execute "npm run build:pages" primeiro.');
  process.exit(1);
}

