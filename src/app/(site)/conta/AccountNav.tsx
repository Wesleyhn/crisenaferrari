'use client'

import { useEffect, useRef, useState } from 'react'

type Item = { id: string; label: string }

// Navegação de Minha conta. `side`: menu lateral do desktop. `bar`: no celular e no iPad em pé, uma faixa
// de atalhos que desliza para o lado e fica presa no topo. Marca o bloco que está na tela:
// é o último cujo topo já chegou perto do alto da janela. No fim da página, é o último de todos.
// Quem clicou num item vê esse item marcado até rolar: perto do fim, a página não consegue levar
// um bloco baixo até o alto, e a conta acima marcaria o vizinho.
export default function AccountNav({ items, variant }: { items: Item[]; variant: 'side' | 'bar' }) {
  const nav = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | undefined>(items[0]?.id)

  const clicked = useRef(false)

  useEffect(() => {
    const update = () => {
      if (clicked.current) return
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const tops = items.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)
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
    window.addEventListener('resize', update)
    return () => {
      gestures.forEach((g) => window.removeEventListener(g, release))
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items])

  // Na faixa, traz o item marcado para o meio. Só mexe na rolagem da faixa, nunca na da página.
  useEffect(() => {
    const el = nav.current
    const link = el?.querySelector<HTMLElement>('[aria-current]')
    if (variant !== 'bar' || !el || !link) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: link.offsetLeft - (el.clientWidth - link.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' })
  }, [active, variant])

  return (
    <nav
      ref={nav}
      aria-label="Minha conta"
      className={
        variant === 'side'
          ? 'flex flex-col font-sans text-sm'
          : 'sticky top-0 z-20 -mx-4 mb-6 flex gap-2 overflow-x-auto border-b border-b4 bg-b1 px-4 py-2 font-sans text-sm [scrollbar-width:none] lg:hidden'
      }
    >
      {items.map((item) => (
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
    </nav>
  )
}
