'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const MAX_MS = 24 * 60 * 60 * 1000 // o setTimeout não aceita prazos longos demais

// Busca a página de novo daqui a `ms`: quando um treino começa ou termina, por exemplo.
// Recebe quanto falta, contado pelo servidor, e não a hora: o relógio do celular pode estar errado.
export default function RefreshIn({ ms }: { ms: number }) {
  const router = useRouter()
  useEffect(() => {
    if (ms > MAX_MS) return
    const timer = setTimeout(() => router.refresh(), ms + 1000)
    return () => clearTimeout(timer)
  }, [ms, router])
  return null
}
