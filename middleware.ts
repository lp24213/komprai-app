import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Função para gerar UUID usando Web Crypto API (compatível com Edge Runtime)
function generateUUID(): string {
  return crypto.randomUUID()
}

// Função para converter string para base64url
function toBase64URL(str: string): string {
  const encoder = new TextEncoder()
  const bytes = encoder.encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  let base64 = btoa(binary)
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

// Função para gerar hash criptografado (simplificado para Edge Runtime)
function encryptRouteIdSync(id: string, type: string = 'default'): string {
  if (!id) return ''
  const secret = 'komprai-secret-key-2024'
  const input = `${type}:${id}:${secret}`
  
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const numbers = '0123456789'
  const symbols = '!@#$%&*+-=?_'
  const allChars = lowercase + uppercase + numbers + symbols
  
  const idHash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const typeHash = type.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const combinedHash = Math.abs(hash) + idHash * 1000 + typeHash * 100
  
  let result = ''
  result += lowercase[Math.abs(hash) % lowercase.length]
  result += uppercase[Math.abs(idHash) % uppercase.length]
  result += numbers[Math.abs(typeHash) % numbers.length]
  result += symbols[Math.abs(combinedHash) % symbols.length]
  
  let seed = combinedHash
  for (let i = 4; i < 22; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const charIndex = seed % allChars.length
    result += allChars[charIndex]
  }
  
  return result.substring(0, 24)
}

export function middleware(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl

  // Permitir TODAS as rotas de categorias PRIMEIRO (podem ter _rsc= no query string)
  if (pathname.startsWith('/categorias/')) {
    return NextResponse.next()
  }
  
  // Permitir requisições RSC (React Server Components) do Next.js
  if (search.includes('_rsc=') || searchParams.has('_rsc')) {
    return NextResponse.next()
  }

  // Permitir arquivos estáticos e APIs
  if (pathname.startsWith('/api/') || 
      pathname.startsWith('/_next/') || 
      pathname.startsWith('/icons/') ||
      pathname.startsWith('/imagens/') ||
      pathname.match(/\.(svg|png|jpg|jpeg|gif|webp|css|js|woff|woff2|ttf|eot|ico)$/)) {
    return NextResponse.next()
  }

  // CRIPTOGRAFIA DE URL: /login -> /login/[hash]
  if (pathname === '/login') {
    const uuid = generateUUID()
    const token = toBase64URL(uuid)
    const url = request.nextUrl.clone()
    url.pathname = `/login/${token}`
    return NextResponse.redirect(url)
  }

  // Se rota já for /login/[token], renderizar normalmente
  if (pathname.startsWith('/login/')) {
    return NextResponse.next()
  }

  // CRIPTOGRAFIA: Bloquear acesso direto a /produto/[id-numérico] sem hash
  // Se alguém tentar acessar /produto/123, redirecionar para página de erro ou home
  const produtoMatch = pathname.match(/^\/produto\/(\d+)$/)
  if (produtoMatch) {
    // Redirecionar para home se tentar acessar ID numérico direto
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  // CRIPTOGRAFIA: Bloquear acesso direto a /lojas/[id-numérico] sem hash
  const lojaMatch = pathname.match(/^\/lojas\/(\d+)$/)
  if (lojaMatch) {
    const url = request.nextUrl.clone()
    url.pathname = '/lojas'
    return NextResponse.redirect(url)
  }

  // CRIPTOGRAFIA: Bloquear acesso direto a /pedidos/[id-numérico] sem hash
  const pedidoMatch = pathname.match(/^\/pedidos\/(\d+)$/)
  if (pedidoMatch) {
    const url = request.nextUrl.clone()
    url.pathname = '/pedidos'
    return NextResponse.redirect(url)
  }

  // Para todas as outras rotas, passar adiante
  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!api|_next|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js|woff|woff2|ttf|eot)$).*)",
  ],
}

