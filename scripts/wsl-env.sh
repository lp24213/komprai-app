# Coloca o Node do Windows no PATH do WSL.
# Rode no WSL: source scripts/wsl-env.sh   (ou  . scripts/wsl-env.sh)
# Depois: npm run build  ou  npm run build:pages

WIN_NODE=$(cmd.exe /c "where node" 2>/dev/null | head -1 | tr -d '\r\n')
if [ -z "$WIN_NODE" ]; then
  echo "Erro: node nao encontrado no Windows."
  return 1 2>/dev/null || exit 1
fi

# C:\Program Files\nodejs\node.exe -> /mnt/c/Program Files/nodejs
NORM=$(echo "$WIN_NODE" | tr '\\' '/')
DRIVE=$(echo "$NORM" | cut -d'/' -f1 | tr '[:upper:]' '[:lower:]' | sed 's/:$//')
REST=$(echo "$NORM" | cut -d'/' -f2- | sed 's|/node.exe$||')
WSL_NODE_DIR="/mnt/$DRIVE/$REST"

export PATH="$WSL_NODE_DIR:$PATH"
echo "Node no PATH: $(which node 2>/dev/null || echo 'erro')"
echo "Rode: npm run build  ou  npm run build:pages"
