import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Mesmo React Compiler que usávamos no Vite: otimiza os componentes sozinho.
  reactCompiler: true,
}

export default nextConfig
