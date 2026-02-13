import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.join(__dirname, '..', 'dist');
const nextDir = path.join(__dirname, '..', '.next');
const publicDir = path.join(__dirname, '..', 'public');

console.log('🚀 Preparando build para Cloudflare Pages...');

// Limpar dist
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

// 1. Copiar public/ para dist/
if (fs.existsSync(publicDir)) {
  const publicFiles = fs.readdirSync(publicDir);
  for (const file of publicFiles) {
    const src = path.join(publicDir, file);
    const dest = path.join(distDir, file);
    if (fs.statSync(src).isDirectory()) {
      copyDir(src, dest);
    } else {
      fs.copyFileSync(src, dest);
    }
  }
  console.log('✅ Copiado public/');
}

// 2. Copiar _next/static para dist/_next/static
const nextStaticDir = path.join(nextDir, 'static');
if (fs.existsSync(nextStaticDir)) {
  const destStaticDir = path.join(distDir, '_next', 'static');
  copyDir(nextStaticDir, destStaticDir);
  console.log('✅ Copiado _next/static/');
}

// 3. Copiar HTMLs gerados do .next/server/app
const serverAppDir = path.join(nextDir, 'server', 'app');
if (fs.existsSync(serverAppDir)) {
  // Copiar index.html da raiz
  const rootIndexHtml = path.join(serverAppDir, 'index.html');
  if (fs.existsSync(rootIndexHtml)) {
    fs.copyFileSync(rootIndexHtml, path.join(distDir, 'index.html'));
    console.log('✅ Copiado index.html');
  }
  
  // Copiar outros HTMLs
  copyHtmlFiles(serverAppDir, distDir);
  console.log('✅ Copiado páginas HTML');
}

// 4. Criar 404.html
const notFoundHtml = path.join(distDir, '_not-found.html');
const fourOhFourHtml = path.join(distDir, '404.html');
if (fs.existsSync(notFoundHtml)) {
  fs.copyFileSync(notFoundHtml, fourOhFourHtml);
  console.log('✅ Criado 404.html');
}

console.log('✅ Build preparado para Cloudflare Pages!');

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

function copyHtmlFiles(src, dest, routePath = '') {
  if (!fs.existsSync(src)) return;
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    
    if (entry.isFile() && entry.name.endsWith('.html')) {
      let destPath;
      
      if (entry.name === 'index.html' && routePath !== '') {
        // Criar pasta para a rota e copiar index.html
        destPath = path.join(dest, routePath, 'index.html');
      } else if (entry.name !== 'index.html') {
        // Copiar outros HTMLs
        destPath = path.join(dest, routePath, entry.name);
      }
      
      if (destPath) {
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.copyFileSync(srcPath, destPath);
      }
    }
    
    if (entry.isDirectory() && !entry.name.startsWith('_') && entry.name !== 'api') {
      const newRoutePath = routePath ? `${routePath}/${entry.name}` : entry.name;
      copyHtmlFiles(srcPath, dest, newRoutePath);
    }
  }
}
