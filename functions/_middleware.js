// Cloudflare Pages middleware - FORÇAR HTTPS E REDIRECIONAR API CALLS
export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);
  
  // FORÇAR HTTPS - Se não for HTTPS, redirecionar para HTTPS
  if (url.protocol !== 'https:') {
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  
  // Permitir TODAS as rotas de categorias PRIMEIRO (podem ter _rsc= no query string)
  // IMPORTANTE: Deve ser ANTES de qualquer outra verificação
  if (url.pathname.startsWith('/categorias/')) {
    return next();
  }
  
  // Permitir requisições RSC (React Server Components) do Next.js
  // Verificar tanto na query string quanto nos parâmetros da URL
  if (url.search.includes('_rsc=') || url.pathname.includes('_rsc=') || url.searchParams.has('_rsc')) {
    return next();
  }
  
  // Permitir todas as rotas que começam com /app ou /_next (Next.js interno)
  if (url.pathname.startsWith('/app/') || url.pathname.startsWith('/_next/')) {
    return next();
  }
  
  // NÃO interceptar arquivos estáticos do Next.js (_next/static, _next/image, etc)
  // Também não interceptar arquivos CSS, JS, fontes, etc
  if (url.pathname.startsWith('/_next/') || 
      url.pathname.match(/\.(css|js|woff|woff2|ttf|eot|svg|png|jpg|jpeg|gif|webp|ico)$/)) {
    return next();
  }
  
  // Redirecionar apenas rotas de API para o backend Worker
  if (url.pathname.startsWith('/api/')) {
    // Chamar o Worker diretamente via workers.dev
    // O Worker está configurado para responder em komprai.app.br/api/*
    const workerUrl = `https://backend-komprai.workers.dev${url.pathname}${url.search}`;
    
    return fetch(workerUrl, {
      method: request.method,
      headers: request.headers,
      body: request.body,
    });
  }
  
  // Deixar o @cloudflare/next-on-pages lidar com todo o resto
  const response = await next();
  
  // ADICIONAR HEADERS DE SEGURANÇA EM TODAS AS RESPOSTAS
  const newHeaders = new Headers(response.headers);
  newHeaders.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  newHeaders.set('X-Frame-Options', 'DENY');
  newHeaders.set('X-Content-Type-Options', 'nosniff');
  newHeaders.set('X-XSS-Protection', '1; mode=block');
  newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      newHeaders.set('Permissions-Policy', 'geolocation=(self "https://komprai.app.br"), camera=(self "https://komprai.app.br"), microphone=(self "https://komprai.app.br")');
      newHeaders.set('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.cloudflare.com https://*.pages.dev https://static.cloudflareinsights.com https://api.map.baidu.com https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https://komprai.app.br https://*.komprai.app.br https://backend-komprai.workers.dev wss://backend-komprai.workers.dev https://static.cloudflareinsights.com https://api.asaas.com https://sandbox.asaas.com https://viacep.com.br https://www.receitaws.com.br https://brasilapi.com.br https://cep.awesomeapi.com.br https://cep.la https://api.postmon.com.br https://api.cnpjs.dev http://ip-api.com https://ipapi.co https://ip-api.io http://ipwhois.app https://ipinfo.io https://freegeoip.app https://api.map.baidu.com https://*.baidu.com https://challenges.cloudflare.com https://www.google-analytics.com https://www.googletagmanager.com; frame-src 'self' https://challenges.cloudflare.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self';");
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}

