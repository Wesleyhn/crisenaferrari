'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import s from './NavShortcuts.module.css'

// Atalhos fixos no topo do menu lateral do painel. Client Component porque
// precisa saber em que página está (usePathname) para destacar o atalho ativo.
const items = [
  { href: '/admin', label: 'Visão geral', icon: '◧', exact: true },
  { href: '/admin/collections/posts/create', label: 'Novo post', icon: '＋' },
  { href: '/admin/collections/fans', label: 'Torcedores', icon: '◎' },
  { href: '/admin/collections/comments', label: 'Comentários', icon: '❝' },
]

export function NavShortcuts() {
  const pathname = usePathname()
  return (
    <div className={s.root}>
      {items.map((it) => {
        const active = it.exact ? pathname === it.href : pathname.startsWith(it.href)
        return (
          <Link key={it.href} href={it.href} className={`${s.link} ${active ? s.active : ''}`} aria-current={active ? 'page' : undefined}>
            <span className={s.icon} aria-hidden>{it.icon}</span>
            {it.label}
          </Link>
        )
      })}
      <a href="/" target="_blank" rel="noreferrer" className={s.link}>
        <span className={s.icon} aria-hidden>↗</span>
        Ver o site
      </a>
    </div>
  )
}
