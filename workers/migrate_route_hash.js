// Script para migrar todos os produtos e vendors para ter route_hash
// Execute: npx wrangler d1 execute komprai-db --file=workers/migrate_route_hash.sql --env production

// Função para gerar route_hash (mesma do api.js)
function generateRouteHash(id, type = 'default', secret = 'komprai-secret-key-2024') {
  if (!id) return null;
  
  const input = `${type}:${id}:${secret}`;
  
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  const idHash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const typeHash = type.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  const baseNumber = Math.abs(hash) * 1000000 + idHash * 10000 + typeHash * 100;
  const multiplier = 1000000000000;
  const longNumber = baseNumber * multiplier + Math.abs(hash) * 1000000;
  
  const finalNumber = Math.floor(longNumber).toString();
  
  if (finalNumber.length < 16) {
    const padding = '0'.repeat(16 - finalNumber.length);
    return finalNumber + padding;
  }
  
  return finalNumber.substring(0, 19);
}

// Este script será executado via SQL direto no D1
// SQL será gerado abaixo

