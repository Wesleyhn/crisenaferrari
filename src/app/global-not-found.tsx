import type { Metadata } from 'next'
import NotFoundContent from '@/components/NotFoundContent'
import { fontVariables } from './fonts'
import './(site)/globals.css'

// 404 para endereços que não existem em lugar nenhum.
// O site tem dois layouts raiz (site e painel), então não existe um layout único para
// envolver o 404: este arquivo monta o próprio <html> com as fontes e o CSS do site.
export const metadata: Metadata = {
  title: 'Página não encontrada · Crise na Ferrari',
  robots: { index: false },
}

export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body>
        <NotFoundContent />
      </body>
    </html>
  )
}
