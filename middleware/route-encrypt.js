// Middleware para gerar hash UUID+base64 para rotas sensíveis
// Redireciona /login para /login/{hash}

import { generateRouteHash, storeRouteMapping } from '@/lib/route-hash'

export function encryptRoute(route) {
  const hash = generateRouteHash()
  storeRouteMapping(hash, route)
  return hash
}

// Rotas sensíveis que precisam de hash
const SENSITIVE_ROUTES = ['/login', '/cadastro', '/perfil', '/configuracoes', '/pedidos', '/enderecos']

export function shouldEncryptRoute(pathname) {
  return SENSITIVE_ROUTES.some(route => pathname === route || pathname.startsWith(route + '/'))
}

