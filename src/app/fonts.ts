import { JetBrains_Mono, Roboto, Saira_Condensed } from 'next/font/google'

// next/font baixa as fontes no build e serve do próprio site:
// mais rápido que o link do Google Fonts e sem "pulo" de layout.
// Fica num arquivo separado porque é usado pelo layout do site e pela página 404 global.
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

export const fontVariables = `${saira.variable} ${roboto.variable} ${jetbrains.variable}`
