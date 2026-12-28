'use client'

import { useEffect } from 'react'

// Links como /conta#capacete numa página com loading.tsx: o navegador procura o bloco enquanto só existe o
// molde, não acha e fica no topo. Este componente vem junto com o conteúdo de verdade e desce até o bloco.
// Se a página já não está no topo, a pessoa rolou ou o navegador voltou ao lugar de antes: não mexe.
export default function HashScroll() {
  useEffect(() => {
    if (window.scrollY > 0) return
    document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView()
  }, [])
  return null
}
