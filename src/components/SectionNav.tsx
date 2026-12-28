'use client'

import { useEffect, useRef, useState } from 'react'

type Item = { id: string; label: string }

// Cada formato tem a moldura (o <nav>) e a lista que desliza dentro dela.
const FRAME = {
  side: '',
  bar: 'sticky top-0 z-20 -mx-4 mb-6 border-b border-b4 bg-b1 lg:hidden',
  post: 'sticky top-0 z-20 -mx-4 mt-10 border-y border-b4 bg-b1 xl:hidden',
  page: 'sticky top-0 z-20 mb-12 border-y border-b4 bg-b1 max-md:mb-8',
}
const SCROLLER = 'relative flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]'
const LIST = { side: 'flex flex-col', bar: SCROLLER, post: SCROLLER, page: `container m-auto ${SCROLLER}` }

// Atalhos para os blocos de uma página longa. `side`: menu lateral (Minha conta no desktop). `bar`: faixa que
// desliza para o lado, presa no topo (Minha conta no celular). `page`: a mesma faixa em qualquer tela (home).
// `post`: a faixa dos capítulos de um post, enquanto não cabe o menu lateral.
// Bloco que não aparece na página (sem dados no momento) fica fora da lista. Marca o bloco que está na tela:
// é o último cujo topo já chegou perto do alto da janela. No fim da página, é o último de todos.
// Quem clicou num item vê esse item marcado até rolar: perto do fim, a página não consegue levar
// um bloco baixo até o alto, e a conta acima marcaria o vizinho.
export default function SectionNav({ items, variant, label }: { items: Item[]; variant: keyof typeof FRAME; label: string }) {
  const list = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string | undefined>(items[0]?.id)

  const [missing, setMissing] = useState('') // ids separados por espaço: texto igual não redesenha
  const clicked = useRef(false)

  useEffect(() => {
    const update = () => {
      const boxes = items.map(({ id }) => document.getElementById(id)?.getBoundingClientRect())
      setMissing(items.filter((_, i) => !boxes[i]?.height).map(({ id }) => id).join(' '))
      if (clicked.current) return
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const tops = boxes.map((box) => (box?.height ? box.top : Infinity))
      const last = Math.max(...tops.filter((top) => top <= 120))
      // Blocos lado a lado têm o mesmo topo: indexOf fica com o primeiro.
      const current = items[tops.indexOf(last)] ?? items[0]
      setActive((atEnd ? items.at(-1) : current)?.id)
    }
    const release = () => {
      clicked.current = false
    }
    const gestures = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    update()
    gestures.forEach((g) => window.addEventListener(g, release, { passive: true }))
    window.addEventListener('scroll', update, { passive: true })
    // Vale para a janela e para blocos que aparecem depois (o cartão de quem entrou).
    const resize = new ResizeObserver(update)
    resize.observe(document.body)
    return () => {
      gestures.forEach((g) => window.removeEventListener(g, release))
      window.removeEventListener('scroll', update)
      resize.disconnect()
    }
  }, [items])

  // Na faixa, traz o item marcado para o meio. Só mexe na rolagem da faixa, nunca na da página.
  useEffect(() => {
    const el = list.current
    const link = el?.querySelector<HTMLElement>('[aria-current]')
    if (variant === 'side' || !el || !link) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: link.offsetLeft - (el.clientWidth - link.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' })
  }, [active, missing, variant])

  const hidden = missing.split(' ')
  const shown = items.filter(({ id }) => !hidden.includes(id))

  return (
    <nav aria-label={label} className={`font-sans text-sm ${FRAME[variant]}`}>
      <div ref={list} className={LIST[variant]}>
        {shown.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={() => {
              clicked.current = true
              setActive(item.id)
            }}
            aria-current={active === item.id ? 'location' : undefined}
            className={`text-c5 transition-colors hover:text-c1 aria-[current]:border-P4 aria-[current]:text-c1 ${
              variant === 'side'
                ? 'border-l-2 border-b4 px-4 py-2 aria-[current]:font-medium'
                : 'flex h-11 shrink-0 items-center rounded-full border border-b4 bg-b2 px-4 whitespace-nowrap'
            }`}
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
