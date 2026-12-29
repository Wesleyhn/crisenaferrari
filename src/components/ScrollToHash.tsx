'use client'

import { useEffect } from 'react'

// Numa página com molde de carregamento (loading.tsx), o navegador procura o #trecho antes de ele existir
// e para no lugar errado. Este componente vai dentro do trecho e rola até ele quando o conteúdo chega.
export default function ScrollToHash({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [id])
  return null
}
