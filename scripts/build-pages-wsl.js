/**
 * Roda build:pages dentro do WSL no MESMO terminal.
 * Coloca o Node do Windows no PATH do WSL para o npm achar o node.
 * Use: npm run build:pages:win
 */
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

// Pasta do Node no Windows (onde estamos rodando) -> WSL path para colocar no PATH
const nodeDir = path.dirname(process.execPath);
const nodePathResult = spawnSync('wsl', ['wslpath', '-u', nodeDir], {
  encoding: 'utf8',
  windowsHide: true,
});
const nodeWslPath = nodePathResult.stdout?.trim() || (() => {
  const n = path.normalize(nodeDir).replace(/\\/g, '/');
  const m = n.match(/^([A-Za-z]):\/?/);
  return m ? '/mnt/' + m[1].toLowerCase() + '/' + n.slice(m[0].length).replace(/\/+/g, '/') : '';
})();

// Usa wslpath do WSL para converter caminho Windows -> WSL (lida com acentos e espaços)
const pathResult = spawnSync('wsl', ['wslpath', '-u', projectRoot], {
  encoding: 'utf8',
  windowsHide: true,
});

if (pathResult.error) {
  console.error('Erro: WSL nao encontrado.');
  console.error('Instale: PowerShell como Admin -> wsl --install -> reinicie.');
  process.exit(1);
}

let wslPath = pathResult.stdout?.trim();
if (!wslPath) {
  const normalized = path.normalize(projectRoot).replace(/\\/g, '/');
  const match = normalized.match(/^([A-Za-z]):\/?/);
  if (match) {
    wslPath = '/mnt/' + match[1].toLowerCase() + '/' + normalized.slice(match[0].length).replace(/\/+/g, '/');
  } else {
    console.error('Erro: nao foi possivel converter o caminho para WSL.');
    process.exit(1);
  }
}

// PATH do WSL precisa do Node do Windows na frente para npm achar "node"
const pathExport = nodeWslPath ? `export PATH="${nodeWslPath.replace(/"/g, '\\"')}:$PATH" && ` : '';
const escaped = wslPath.replace(/'/g, "'\\''");
const cmd = `${pathExport}cd '${escaped}' && npm run build:pages`;

console.log('Build no WSL (mesmo terminal)...\n');
const result = spawnSync('wsl', ['-e', 'bash', '-c', cmd], {
  stdio: 'inherit',
  shell: false,
  windowsHide: true,
});

process.exit(result.status !== null ? result.status : 1);
