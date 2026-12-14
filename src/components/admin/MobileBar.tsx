'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useNav } from '@payloadcms/ui'
import s from './MobileBar.module.css'

// Barra de atalhos fixa no rodapé do painel, só no celular e no iPad (até 1024px,
// quando o menu lateral do Payload fica escondido atrás do botão ☰).
// Entra em admin.components.header no payload.config, então aparece em todas as telas.
// Client Component: usa usePathname (atalho ativo) e useNav (abrir o menu do Payload).
const items = [
  { href: '/admin', label: 'Início', icon: '◧', exact: true },
  { href: '/admin/collections/posts', label: 'Posts', icon: '☰' },
  { href: '/admin/collections/posts/create', label: 'Novo', icon: '＋', primary: true },
  { href: '/admin/collections/fans', label: 'Torcedores', icon: '◎' },
]

export function MobileBar() {
  const pathname = usePathname()
  const { navOpen, setNavOpen } = useNav()

  // cf-mobile-bar: nome fixo usado no custom.scss (espaço no rodapé e teclado aberto).
  return (
    <nav className={`${s.bar} cf-mobile-bar`} aria-label="Atalhos do painel">
      {items.map((it) => {
        // "Posts" não fica ativo na tela de criar post: ali o ativo é o "Novo".
        const active = it.exact
          ? pathname === it.href
          : pathname.startsWith(it.href) && !(it.href === '/admin/collections/posts' && pathname.endsWith('/create'))
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`${s.item} ${it.primary ? s.primary : ''} ${active ? s.active : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => setNavOpen(false)}
          >
            <span className={s.icon} aria-hidden>{it.icon}</span>
            <span className={s.label}>{it.label}</span>
          </Link>
        )
      })}
      <button
        type="button"
        className={`${s.item} ${navOpen ? s.active : ''}`}
        aria-expanded={navOpen}
        onClick={() => setNavOpen(!navOpen)}
      >
        <span className={s.icon} aria-hidden>≡</span>
        <span className={s.label}>Menu</span>
      </button>
    </nav>
  )
}
