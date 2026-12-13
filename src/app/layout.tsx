import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Roboto, Saira_Condensed } from 'next/font/google'
import './globals.css'

// next/font baixa as fontes no build e serve do próprio site:
// mais rápido que o link do Google Fonts e sem "pulo" de layout.
const saira = Saira_Condensed({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-saira',
})
const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-roboto',
})
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains',
})

const description =
  'A casa dos Burrinhos de Maranello: resenha, paixão e sofrimento com a Scuderia Ferrari. Entre no grupo e sofra junto com os tifosi.'

// Substitui as tags <meta> que ficavam no index.html.
// Cada página pode exportar o próprio `metadata` para sobrescrever estes valores.
export const metadata: Metadata = {
  metadataBase: new URL('https://crisenaferrari.com.br'),
  title: {
    default: 'Crise na Ferrari · Burrinhos de Maranello',
    template: '%s · Crise na Ferrari', // páginas internas: "Análises · Crise na Ferrari"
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

// O layout envolve TODAS as páginas: é o lugar do <html> e do <body>.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${saira.variable} ${roboto.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  )
}
