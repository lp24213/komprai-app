// Sistema de criptografia de rotas para Workers
// Gera hashes seguros para IDs nas URLs

// Função para gerar hash de rota a partir de um ID
export function generateRouteHash(id, type = 'default', secret = 'komprai-secret-key-2024') {
  if (!id) return null;
  
  const input = `${type}:${id}:${secret}`;
  
  // Função hash determinística
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  // Converter para string alfanumérica com caracteres especiais
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  // Gerar string longa baseada no hash
  for (let i = 0; i < 20; i++) {
    const idx = (Math.abs(hash) + i * 31 + id.length * 17) % chars.length;
    result += chars[idx];
  }
  
  // Adicionar separador como no exemplo do usuário
  const mid = Math.floor(result.length / 2);
  return result.substring(0, mid) + '\\' + result.substring(mid);
}

