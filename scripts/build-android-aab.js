import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
// Tentar encontrar a área de trabalho (Desktop ou OneDrive)
const desktopPath = process.env.USERPROFILE 
  ? path.join(process.env.USERPROFILE, 'OneDrive', 'Área de Trabalho')
  : path.join(process.env.HOME || '', 'Desktop');

console.log('🔨 Building Android AAB...');

try {
  // 1. Build do Next.js primeiro
  console.log('📦 Building Next.js...');
  execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });

  // 2. Copiar assets para Android
  console.log('📱 Syncing Capacitor...');
  execSync('npx cap sync android', { cwd: rootDir, stdio: 'inherit' });

  // 3. Build do AAB
  console.log('🏗️  Building AAB...');
  const androidDir = path.join(rootDir, 'android');
  const isWindows = process.platform === 'win32';
  const gradleCommand = isWindows ? 'gradlew.bat bundleRelease' : './gradlew bundleRelease';
  execSync(gradleCommand, { cwd: androidDir, stdio: 'inherit', shell: true });

  // 4. Encontrar o AAB gerado
  const aabPath = path.join(androidDir, 'app', 'build', 'outputs', 'bundle', 'release', 'app-release.aab');
  
  if (fs.existsSync(aabPath)) {
    // 5. Copiar para área de trabalho
    // Tentar criar o diretório se não existir
    let finalDesktopPath = desktopPath;
    if (!fs.existsSync(desktopPath)) {
      try {
        fs.mkdirSync(desktopPath, { recursive: true });
      } catch (e) {
        // Se falhar, usar Desktop padrão
        const fallbackPath = path.join(process.env.USERPROFILE || process.env.HOME || '', 'Desktop');
        if (fs.existsSync(fallbackPath)) {
          finalDesktopPath = fallbackPath;
        } else {
          // Se ainda não existir, usar o diretório raiz do projeto
          finalDesktopPath = rootDir;
        }
      }
    }
    
    // Ler versionCode do build.gradle
    const buildGradlePath = path.join(androidDir, 'app', 'build.gradle');
    const buildGradleContent = fs.readFileSync(buildGradlePath, 'utf8');
    const versionCodeMatch = buildGradleContent.match(/versionCode\s+(\d+)/);
    const versionCode = versionCodeMatch ? versionCodeMatch[1] : '8';
    const destPath = path.join(finalDesktopPath, `komprai-release-v${versionCode}.aab`);
    fs.copyFileSync(aabPath, destPath);
    console.log('✅ AAB criado com sucesso!');
    console.log(`📱 Localização: ${destPath}`);
    console.log(`📦 Versão: ${versionCode}`);
    console.log('🎉 Pronto para upload na Google Play Store!');
  } else {
    console.error('❌ AAB não encontrado em:', aabPath);
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Erro ao construir AAB:', error.message);
  process.exit(1);
}


