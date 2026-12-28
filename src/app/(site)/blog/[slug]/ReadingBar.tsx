'use client'

import { useEffect, useRef } from 'react'

// Faixa fina no topo: quanto do texto já passou. Mede só o texto (id "texto"), não a página toda,
// senão os comentários e os posts relacionados contariam como leitura.
// Escreve direto no estilo, sem estado do React: a rolagem dispara muitas vezes por segundo.
export default function ReadingBar() {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = () => {
      const box = document.getElementById('texto')?.getBoundingClientRect()
      if (!box || !bar.current) return
      // 0 quando o texto começa a aparecer; 1 quando a última linha entra na tela.
      const read = (window.innerHeight - box.top) / box.height
      const progress = box.top >= window.innerHeight / 2 ? 0 : Math.min(1, Math.max(0, read))
      bar.current.style.transform = `scaleX(${progress})`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return <div ref={bar} aria-hidden="true" className="fixed inset-x-0 top-0 z-30 h-1 origin-left bg-P4" style={{ transform: 'scaleX(0)' }} />
}
