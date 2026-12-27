'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { PrimaOraResponse } from '@/app/api/prima-ora/route'
import HelmetAvatar from '@/components/HelmetAvatar'
import { PRIMA_ORA_LIMIT } from '@/lib/prima-ora'
import type { Founder } from '@/lib/prima-ora-db'
import { useSessionState } from '@/lib/use-signed-in'

const FIRST = 10 // quantos aparecem antes do "Ver todos"

// Seção "Prima Ora" da home: os 100 primeiros torcedores. A home é estática e vai para o Google;
// os nicknames são pedidos pelo navegador, então ficam fora do HTML que o Google lê.
export default function PrimaOraSection() {
  const [data, setData] = useState<PrimaOraResponse | null>(null)
  const [all, setAll] = useState(false)
  const session = useSessionState()

  useEffect(() => {
    let active = true
    fetch('/api/prima-ora')
      .then((res) => (res.ok ? (res.json() as Promise<PrimaOraResponse>) : null))
      .then((next) => active && setData(next))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const taken = Math.min(data?.taken ?? 0, PRIMA_ORA_LIMIT)
  const left = PRIMA_ORA_LIMIT - taken
  const founders = data?.founders ?? []
  const shown = all ? founders : founders.slice(0, FIRST)

  return (
    <section id="prima-ora" aria-labelledby="titulo-prima-ora" className="fade-in container m-auto mb-12 scroll-mt-20 px-4">
      <div className="grid gap-8 rounded-2xl border border-b4 border-t-P5 bg-b2 p-6 max-md:p-4 lg:grid-cols-[2fr_3fr] lg:gap-12" style={{ borderTopWidth: 4 }}>
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-5">
            <HelmetAvatar avatar="oro" className="size-20 shrink-0" />
            <div>
              <span className="font-sans text-xs tracking-widest text-c5 uppercase">Tifosi della prima ora</span>
              <h2 id="titulo-prima-ora" className="mt-1 font-display text-4xl leading-none font-bold text-c1 uppercase max-md:text-3xl">
                Prima Ora
              </h2>
            </div>
          </div>
          <p className="font-sans text-sm leading-relaxed text-c5">
            Os {PRIMA_ORA_LIMIT} primeiros torcedores do site ganham um número só seu, o selo ao lado do nickname e o
            capacete dourado. Não se compra: é de quem chegou primeiro.
          </p>

          {data && (
            <div className="font-sans text-sm">
              <p className="font-medium text-c1">
                {left > 1 ? `Restam ${left} números` : left === 1 ? 'Resta 1 número' : `Os ${PRIMA_ORA_LIMIT} números já têm dono`}
              </p>
              {left > 0 && (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-b4" aria-hidden="true">
                  <div className="h-full rounded-full bg-P5" style={{ width: `${(taken / PRIMA_ORA_LIMIT) * 100}%` }} />
                </div>
              )}
            </div>
          )}

          {session === false && data && left > 0 && (
            <Link href="/entrar?modo=criar" className="flex h-11 items-center self-start rounded-xl bg-P4 px-5 font-sans text-sm font-medium text-c1 transition-opacity hover:opacity-90">
              Criar conta e garantir o meu
            </Link>
          )}
          {session && (
            <Link href="/conta#prima-ora" prefetch={false} className="self-start font-sans text-sm text-c1 underline transition-colors hover:text-P4">
              Ver em Minha conta
            </Link>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="mb-3 font-sans text-xs tracking-widest text-c5 uppercase">Quem é</h3>
          {founders.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {shown.map((f) => (
                <li key={f.number} className="max-w-full">
                  <FounderChip founder={f} />
                </li>
              ))}
            </ul>
          )}
          {data && founders.length === 0 && <p className="font-sans text-sm text-c5">Ninguém apareceu ainda.</p>}
          {founders.length > FIRST && (
            <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="mt-3 font-sans text-sm text-c1 underline transition-colors hover:text-P4">
              {all ? 'Ver menos' : `Ver todos (${founders.length})`}
            </button>
          )}
          <p className="mt-4 font-sans text-xs text-c5">Só aparece quem escolheu aparecer, em Minha conta.</p>
        </div>
      </div>
    </section>
  )
}

function FounderChip({ founder: f }: { founder: Founder }) {
  const className = 'flex items-center gap-2 rounded-full border border-b4 bg-b1 py-1 pr-4 pl-1 font-sans text-sm'
  const content = (
    <>
      <HelmetAvatar avatar={f.avatar} className="size-9 shrink-0" />
      <span className="min-w-0 truncate text-c1">@{f.nickname}</span>
      <span className="font-mono text-P5">
        <span className="sr-only">número </span>
        {f.number}
      </span>
    </>
  )
  return f.profile ? (
    <Link href={f.profile} prefetch={false} className={`${className} transition-colors hover:border-c5`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  )
}
