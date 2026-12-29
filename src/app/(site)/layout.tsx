import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import PwaSetup from '@/components/PwaSetup'
import { fontVariables } from '../fonts'
import './globals.css'

const description =
  'A casa dos Burrinhos de Maranello: resenha, paixão e sofrimento com a Scuderia Ferrari. Entre no grupo e sofra junto com os tifosi.'

// Substitui as tags <meta> que ficavam no index.html.
// Cada página pode exportar o próprio `metadata` para sobrescrever estes valores.
export const metadata: Metadata = {
  metadataBase: new URL('https://crisenaferrari.com.br'),
  title: {
    default: 'Crise na Ferrari · Burrinhos de Maranello',
    template: '%s · Crise na Ferrari', // páginas internas: "Blog · Crise na Ferrari"
  },
  description,
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  // Instalado no iPhone: o nome embaixo do ícone e a barra do relógio preta, como o fundo do site.
  appleWebApp: { capable: true, title: 'Crise na Ferrari', statusBarStyle: 'black' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Crise na Ferrari',
    title: 'Crise na Ferrari · Burrinhos de Maranello',
    description: 'Resenha, paixão e sofrimento com a Scuderia. Entre no grupo e sofra junto com os tifosi.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Ferrari vermelha na pista de Monza com a arquibancada lotada de tifosi',
      },
    ],
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#0b0b0c',
}

// Layout raiz do site público. O painel (/admin) tem o próprio layout em src/app/(payload)/.
// Pastas entre parênteses, como (site), organizam rotas sem aparecer no endereço.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body>
        {children}
        <PwaSetup />
        {/* Contagem de visitas da Vercel: sem cookies e sem identificar ninguém
            (cada visitante vira um código que muda todo dia). Só funciona no site
            publicado; no seu computador não conta nada. Os números ficam na aba
            Analytics do projeto na Vercel. O painel (/admin) fica de fora. */}
        <Analytics />
      </body>
    </html>
  )
}
