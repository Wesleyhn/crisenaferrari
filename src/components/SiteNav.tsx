'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const nav = [
  { href: '/calendario', label: 'Calendário' },
  { href: '/classificacao', label: 'Classificação' },
  { href: '/pilotos', label: 'Pilotos' },
  { href: '/blog', label: 'Blog' },
]

// Componente de cliente: precisa de estado (menu aberto/fechado) e de saber a página atual.
// No desktop mostra os links em linha; no celular, um botão ☰ abre a lista.
export default function SiteNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // A página atual (ou uma "filha" dela: /pilotos/leclerc conta como Pilotos).
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    // Esc fecha o menu (teclado).
    <nav aria-label="Principal" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {/* Desktop */}
      <ul className="flex gap-6 font-sans text-sm max-md:hidden">
        {nav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              className="whitespace-nowrap text-c5 transition-colors hover:text-c1 aria-[current=page]:text-c1"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      {/* Celular */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="menu-celular"
        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        className="flex size-11 items-center justify-center rounded-lg border border-b4 text-c1 md:hidden"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      {/* Painel que abre abaixo do cabeçalho, ocupando a largura da tela */}
      <ul
        id="menu-celular"
        hidden={!open}
        className="absolute inset-x-0 top-full z-50 border-b border-c5 bg-b1 px-4 pb-4 font-sans md:hidden"
      >
        {nav.map((item) => (
          <li key={item.href} className="border-b border-b3 last:border-b-0">
            <Link
              href={item.href}
              onClick={() => setOpen(false)} // fecha ao escolher uma página
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              className="flex items-center justify-between py-4 text-lg text-c1 aria-[current=page]:text-P4"
            >
              {item.label}
              <span aria-hidden="true" className="text-c5">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
