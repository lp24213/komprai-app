/**
 * Deploy da pasta out/ para Cloudflare Pages com caminho absoluto (evita wrangler varrer pastas erradas).
 * Rode na pasta do projeto: node scripts/deploy-pages.js
 */
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const outDir = path.resolve(projectRoot, 'out');

const result = spawnSync(
  'npx',
  ['wrangler', 'pages', 'deploy', outDir, '--project-name=komprai', '--commit-dirty=true'],
  { stdio: 'inherit', shell: false, cwd: projectRoot }
);

process.exit(result.status ?? 1);
