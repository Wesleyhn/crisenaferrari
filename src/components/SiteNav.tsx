'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSignedIn } from '@/lib/use-signed-in'
import { useStaff } from '@/lib/use-staff'

const nav = [
  { href: '/calendario', label: 'Calendário' },
  { href: '/classificacao', label: 'Classificação' },
  { href: '/pilotos', label: 'Pilotos' },
  { href: '/telemetria', label: 'Telemetria' },
  { href: '/wec', label: 'WEC' },
  { href: '/bolao', label: 'Bolão' },
  { href: '/blog', label: 'Blog' },
]

const iconClass = 'size-5'
// Ícone de "painel" (grade), para o atalho dos ADMs.
const PanelIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
)
const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={iconClass} aria-hidden="true">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={iconClass} aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

// Componente de cliente: precisa de estado (menu aberto/fechado) e de saber a página atual.
// No computador mostra os links em linha; no celular e no iPad em pé, o botão ☰ abre o menu em tela cheia.
export default function SiteNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const openButton = useRef<HTMLButtonElement>(null)
  const signedIn = useSignedIn()
  const staff = useStaff()
  const account = signedIn ? { href: '/conta', label: 'Minha conta' } : { href: '/entrar', label: 'Entrar' }

  // A página atual (ou uma "filha" dela: /pilotos/leclerc conta como Pilotos).
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  const close = () => {
    setOpen(false)
    openButton.current?.focus() // o foco do teclado volta para o botão ☰
  }

  // Enquanto o menu está aberto: a página de trás não rola e Esc fecha.
  // O useEffect sincroniza o React com algo fora dele (o <body> e o teclado);
  // o "return" desfaz tudo quando o menu fecha.
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        openButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <nav aria-label="Principal">
      {/* Desktop */}
      <ul className="flex items-center gap-4 font-sans text-sm max-lg:hidden xl:gap-6">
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
        {staff && (
          <li>
            {/* O painel tem outro layout raiz: o Next carrega a página inteira, então não pré-carrega. */}
            <Link href="/admin" prefetch={false} className="flex items-center gap-1.5 whitespace-nowrap text-P4 transition-colors hover:text-c1">
              <PanelIcon />
              Painel
            </Link>
          </li>
        )}
        <li>
          <Link
            href={account.href}
            aria-current={isCurrent(account.href) ? 'page' : undefined}
            className="rounded-full border border-b4 px-4 py-1.5 whitespace-nowrap text-c1 transition-colors hover:border-c5 aria-[current=page]:border-P4"
          >
            {account.label}
          </Link>
        </li>
      </ul>

      {/* Celular: botão que abre o menu */}
      <button
        ref={openButton}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Abrir menu"
        className="flex size-11 items-center justify-center rounded-lg border border-b4 text-c1 lg:hidden"
      >
        <MenuIcon />
      </button>

      {/* Menu em tela cheia. createPortal coloca ele direto no <body>, fora do cabeçalho:
          assim nenhuma animação ou camada do cabeçalho limita o tamanho dele.
          Só existe quando está aberto, então no servidor (sem document) nunca é desenhado. */}
      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            // Clicar em qualquer lugar do fundo (fora dos links) fecha o menu.
            onClick={close}
            className="fixed inset-0 z-50 flex flex-col bg-b1/75 backdrop-blur-md motion-safe:animate-menu-in lg:hidden"
          >
            <div className="flex justify-end px-4 py-4">
              <button
                type="button"
                onClick={close}
                autoFocus // o foco vai para o ✕ ao abrir (quem usa teclado já está dentro do menu)
                aria-label="Fechar menu"
                className="flex size-11 items-center justify-center rounded-lg border border-b4 bg-b1/60 text-c1"
              >
                <CloseIcon />
              </button>
            </div>

            <ul className="flex flex-1 flex-col items-center justify-center gap-2 pb-16 font-display">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => {
                      e.stopPropagation() // o clique não "vaza" para o fundo
                      setOpen(false)
                    }}
                    aria-current={isCurrent(item.href) ? 'page' : undefined}
                    className="block px-6 py-3 text-4xl font-bold text-c1 uppercase transition-colors hover:text-P4 aria-[current=page]:text-P4"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {staff && (
                <li className="mt-6">
                  <Link
                    href="/admin"
                    prefetch={false}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2 px-6 py-3 font-sans text-lg text-P4 transition-colors hover:text-c1"
                  >
                    <PanelIcon className="size-5" />
                    Painel administrativo
                  </Link>
                </li>
              )}
              <li className={staff ? '' : 'mt-6'}>
                <Link
                  href={account.href}
                  onClick={(e) => {
                    e.stopPropagation()
                    setOpen(false)
                  }}
                  aria-current={isCurrent(account.href) ? 'page' : undefined}
                  className="block rounded-full border border-b4 bg-b1/60 px-8 py-3 font-sans text-lg text-c1 aria-[current=page]:border-P4"
                >
                  {account.label}
                </Link>
              </li>
            </ul>
          </div>,
          document.body,
        )}
    </nav>
  )
}
