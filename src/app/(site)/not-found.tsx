import type { Metadata } from 'next'
import NotFoundContent from '@/components/NotFoundContent'

// Usado quando uma página do site chama notFound(), por exemplo um post que não existe.
export const metadata: Metadata = { title: 'Página não encontrada' }

export default function NotFound() {
  return <NotFoundContent />
}
