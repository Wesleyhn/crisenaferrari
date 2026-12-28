'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { ReactionsResponse } from '@/app/api/reacoes/route'
import { REACTIONS, type ReactionKind } from '@/lib/reactions/kinds'
import { react } from './actions'

const FAILED = { error: 'Não deu certo. Confira a internet e tente de novo.' }

// Bandeira, coração partido e burrinho.
const ICONS: Record<ReactionKind, string> = {
  forza: 'M5 2.500a1 1 0 0 1 1 1V4c4-2 8 2 13 0v10c-5 2-9-2-13 0v7.500a1 1 0 0 1-2 0v-18a1 1 0 0 1 1-1Z',
  crise:
    'M11 20.500C5.500 16.500 2 13 2 8.500A5.500 5.500 0 0 1 11 4.400L9 9l4 3-2 8.500Zm2.500-1.200L15.300 11.200 11.600 8.400 13.300 4.100A5.500 5.500 0 0 1 22 8.500c0 4-3.400 7.300-8.500 10.800Z',
  burrada:
    'M7.700 8.500C4.900 7.200 3 4.600 3 1.200c3.200.4 6 2.300 7.200 4.900.5-.8 1.100-1.300 1.800-1.500.7.2 1.300.7 1.800 1.500C15 3.500 17.800 1.600 21 1.200c0 3.400-1.900 6-4.700 7.300.4 1.300.5 2.700.3 4.200l-.6 3.200c.8.7 1.300 1.600 1.300 2.700 0 2.300-2.300 4.100-5.300 4.100s-5.300-1.800-5.300-4.100c0-1.100.5-2 1.300-2.700l-.6-3.200c-.2-1.500-.1-2.900.3-4.200ZM9.700 10.300a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm4.600 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM10.300 18a.8.8 0 1 0 0 1.600.8.8 0 0 0 0-1.600Zm3.400 0a.8.8 0 1 0 0 1.600.8.8 0 0 0 0-1.600Z',
}

// Todo mundo vê os totais; reagir é só para quem tem conta. Tocar de novo na sua reação tira.
export default function Reactions({ postId, slug }: { postId: number; slug: string }) {
  const [data, setData] = useState<ReactionsResponse | null>(null)
  const [invite, setInvite] = useState(false)
  const [error, setError] = useState('')
  const busy = useRef(false)

  useEffect(() => {
    let active = true
    fetch(`/api/reacoes?post=${postId}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      // Se a pessoa já reagiu enquanto isto carregava, vale o que ela fez.
      .then((next: ReactionsResponse | null) => active && next && setData((now) => now ?? next))
      .catch(() => {}) // sem os totais, os botões continuam funcionando
    return () => {
      active = false
    }
  }, [postId])

  const choose = async (kind: ReactionKind) => {
    if (data && !data.signedIn) return setInvite(true)
    if (busy.current) return // um pedido de cada vez
    busy.current = true
    setError('')

    // Mostra na hora, sem esperar o servidor. Se der errado, volta ao que era.
    const before = data
    const next = before?.mine === kind ? null : kind
    if (before) {
      const counts = { ...before.counts }
      if (before.mine) counts[before.mine] = Math.max(0, counts[before.mine] - 1)
      if (next) counts[next] += 1
      setData({ ...before, counts, mine: next })
    }
    const result = await react(postId, next).catch(() => FAILED)
    if ('view' in result && result.view) setData({ ...result.view, signedIn: true })
    else {
      setData(before)
      if ('signedOut' in result && result.signedOut) setInvite(true)
      else setError(result.error ?? FAILED.error)
    }
    busy.current = false
  }

  return (
    <section aria-labelledby="reacoes" className="mt-10 border-t border-b3 pt-8 font-sans">
      <h2 id="reacoes" className="mb-3 text-xs tracking-widest text-c5 uppercase">
        O que achou?
      </h2>
      <div className="grid max-w-md grid-cols-3 gap-2">
        {REACTIONS.map(({ value, label }) => {
          const mine = data?.mine === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={mine}
              onClick={() => choose(value)}
              className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-sm transition-colors ${
                mine ? 'border-P4 bg-P4/15 text-c1' : 'border-b4 bg-b2 text-c5 hover:border-c5 hover:text-c1'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" className={`size-7 ${mine ? 'text-P4' : ''}`} aria-hidden="true">
                <path d={ICONS[value]} />
              </svg>
              <span className="font-medium text-c1">{label}</span>
              {/* O traço guarda o lugar do número: nada pula quando ele chega. */}
              <span className="font-mono text-xs">{data ? data.counts[value].toLocaleString('pt-BR') : '–'}</span>
            </button>
          )
        })}
      </div>
      <div role="status" className="mt-3 text-sm text-c5 empty:hidden">
        {invite ? (
          <>
            Reagir é para quem tem conta.{' '}
            <Link href={`/entrar?modo=criar&next=/blog/${slug}`} className="text-c1 underline">
              Criar conta grátis
            </Link>{' '}
            ou{' '}
            <Link href={`/entrar?next=/blog/${slug}`} className="text-c1 underline">
              entrar
            </Link>
          </>
        ) : (
          error
        )}
      </div>
    </section>
  )
}
