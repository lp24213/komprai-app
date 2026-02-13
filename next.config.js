/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build estático (pasta out/) quando NEXT_STATIC_EXPORT=1 — funciona no Windows
  ...(process.env.NEXT_STATIC_EXPORT === '1' ? { output: 'export' } : {}),
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'komprai.app.br', pathname: '/**' },
      { protocol: 'https', hostname: 'www.komprai.app.br', pathname: '/**' },
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
      { protocol: 'https', hostname: '**', pathname: '/**' },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  // Performance optimizations
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  swcMinify: true,
  // Headers (não aplicados em output: export; use _headers no deploy ou Cloudflare)
  ...(process.env.NEXT_STATIC_EXPORT !== '1'
    ? {
        async headers() {
          return [
            {
              source: '/:path*',
              headers: [
                { key: 'X-DNS-Prefetch-Control', value: 'on' },
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
              ],
            },
          ]
        },
      }
    : {}),
}

export default nextConfig
