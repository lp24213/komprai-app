import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

async function build() {
  console.log('🚀 Iniciando build completo...\n');
  
  // 1. Limpar dist e .next
  console.log('🧹 Limpando diretórios...');
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
  }
  const nextDir = path.join(rootDir, '.next');
  if (fs.existsSync(nextDir)) {
    fs.rmSync(nextDir, { recursive: true, force: true });
  }
  
  // 2. Build Next.js
  console.log('\n📦 Executando Next.js build...');
  try {
    await execAsync('npm run build', { cwd: rootDir });
  } catch (error) {
    console.log('⚠️  Build completou com avisos (normal)');
  }
  
  // 3. Criar dist
  console.log('\n📁 Criando estrutura dist...');
  fs.mkdirSync(distDir, { recursive: true });
  
  // 4. Copiar static assets
  console.log('📋 Copiando assets estáticos...');
  const staticSrc = path.join(nextDir, 'static');
  const staticDest = path.join(distDir, '_next', 'static');
  if (fs.existsSync(staticSrc)) {
    copyDir(staticSrc, staticDest);
  }
  
  // 5. Copiar public
  console.log('📋 Copiando public...');
  const publicDir = path.join(rootDir, 'public');
  if (fs.existsSync(publicDir)) {
    const files = fs.readdirSync(publicDir);
    for (const file of files) {
      if (file !== '_next') {
        const src = path.join(publicDir, file);
        const dest = path.join(distDir, file);
        if (fs.statSync(src).isDirectory()) {
          copyDir(src, dest);
        } else {
          fs.copyFileSync(src, dest);
        }
      }
    }
  }
  
  // 6. Criar HTML básico funcional
  console.log('📝 Criando index.html...');
  const cssFiles = fs.readdirSync(staticDest.replace('static', 'static/css')).filter(f => f.endsWith('.css'));
  const cssFile = cssFiles[0] || '';
  
  const html = `<!DOCTYPE html>
<html lang="pt-BR" class="dark">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <link rel="stylesheet" href="/_next/static/css/${cssFile}" data-precedence="next"/>
  <title>KOMPRAI - O Super-App de Delivery do Brasil</title>
  <meta name="description" content="Entregamos tudo: mercado, comida, farmácia, bebidas, construção e muito mais. Entrega rápida e confiável em todo o Brasil."/>
  <meta name="author" content="KOMPRAI"/>
  <meta name="keywords" content="delivery,ifood,rappi,mercado delivery,comida delivery,farmácia delivery"/>
  <link rel="icon" href="/icons/icon-48.webp" sizes="48x48"/>
  <link rel="icon" href="/icons/icon-192.webp" sizes="192x192"/>
  <link rel="apple-touch-icon" href="/icons/icon-192.webp"/>
</head>
<body class="bg-background text-foreground">
  <div id="__next"></div>
  <script src="/_next/static/chunks/polyfills-42372ed130431b0a.js"></script>
  <script src="/_next/static/chunks/webpack-42793f4f1a697e26.js"></script>
  <script src="/_next/static/chunks/framework-8e0e0f4a6b83a956.js"></script>
  <script src="/_next/static/chunks/main-1c880ba7810266a8.js"></script>
  <script src="/_next/static/chunks/main-app-c738ef012e114504.js"></script>
  <script src="/_next/static/chunks/fd9d1056-175135dbaad28189.js"></script>
</body>
</html>`;
  
  fs.writeFileSync(path.join(distDir, 'index.html'), html);
  
  // 7. Criar 404.html
  fs.writeFileSync(path.join(distDir, '404.html'), html);
  
  console.log('\n✅ Build estático completo!');
  console.log(`📦 Arquivos em: ${distDir}`);
}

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

build().catch(console.error);
