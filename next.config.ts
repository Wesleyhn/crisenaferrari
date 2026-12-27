import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  // Mesmo React Compiler que usávamos no Vite: otimiza os componentes sozinho.
  reactCompiler: true,
  experimental: {
    // O site tem dois layouts raiz (site e painel /admin); o 404 global fica em
    // src/app/global-not-found.tsx.
    globalNotFound: true,
  },
  images: {
    // Imagens locais que o next/image pode otimizar.
    localPatterns: [
      { pathname: '/carrossel/**' },
      { pathname: '/api/media/file/**' }, // uploads do painel em desenvolvimento
    ],
    remotePatterns: [
      // Uploads do painel em produção ficam no Vercel Blob.
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
      // Fotos dos pilotos (vêm da OpenF1, hospedadas pela F1).
      { protocol: 'https', hostname: 'media.formula1.com', pathname: '/**' },
      // Arte do Race Quiz, no site do parceiro (Haas BR).
      { protocol: 'https', hostname: 'race-quiz-beta.netlify.app', pathname: '/img/**' },
    ],
  },
  // Endereços antigos que mudaram de lugar. permanent: true responde 308, e o Google
  // passa a indexar o endereço novo.
  async redirects() {
    return [
      // As análises da temporada viraram posts do blog.
      { source: '/analises', destination: '/blog', permanent: true },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

// withPayload ajusta o Next para rodar o Payload (painel + API) dentro do mesmo projeto.
export default withPayload(nextConfig, { devBundleServerPackages: false })
