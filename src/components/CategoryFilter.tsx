'use client'

import { type ReactNode, useState } from 'react'

type Item = { id: number; category: string; node: ReactNode }

const tabs = [
  { value: 'all', label: 'Tudo' },
  { value: 'f1', label: 'F1' },
  { value: 'wec', label: 'WEC' },
]

// Filtro do /blog. A página continua estática: o servidor já manda todos os cards
// prontos (com imagem otimizada) e o navegador só esconde os de outra categoria.
export default function CategoryFilter({ items }: { items: Item[] }) {
  const [active, setActive] = useState('all')
  const visible = items.filter((it) => active === 'all' || it.category === active)

  return (
    <>
      <div role="group" aria-label="Filtrar por categoria" className="fade-in stagger-3 mb-8 flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={active === tab.value}
            onClick={() => setActive(tab.value)}
            className={`rounded-full border px-4 py-1.5 font-sans text-sm transition-colors ${
              active === tab.value ? 'border-P1 bg-P1 text-c1' : 'border-b4 bg-b2 text-c5 hover:text-c1'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="font-sans text-c5">Nenhum post nesta categoria ainda.</p>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{visible.map((it) => it.node)}</ul>
      )}
    </>
  )
}
