'use client'

import { useEffect, useState } from 'react'
import type { PollResponse } from '@/app/api/enquete/route'
import { MIN_TEAM_VOTES, type PollOption, type PollResults } from '@/lib/poll/rules'
import AccountInvite from './AccountInvite'
import { vote } from './actions'

const FAILED = { error: 'Não deu certo. Confira a internet e tente de novo.' }
const votes = (n: number) => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'voto' : 'votos'}`

type Props = { postId: number; slug: string; question: string; options: PollOption[] }

// A pergunta e as respostas vêm prontas na página; os votos são pedidos na hora.
// O resultado só aparece depois do voto.
export default function Poll({ postId, slug, question, options }: Props) {
  const [data, setData] = useState<PollResponse | null>(null)
  const [changing, setChanging] = useState(false)
  const [pending, setPending] = useState<string | null>(null)
  const [invite, setInvite] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetch(`/api/enquete?post=${postId}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      // Se a pessoa já votou enquanto isto carregava, vale o voto dela.
      .then((next: PollResponse | null) => active && next && setData((now) => now ?? next))
      .catch(() => {}) // sem os totais, ainda dá para votar
    return () => {
      active = false
    }
  }, [postId])

  const choose = async (option: string) => {
    if (data && !data.signedIn) return setInvite(true)
    if (pending) return
    setPending(option)
    setError('')
    const result = await vote(postId, option).catch(() => FAILED)
    if ('view' in result && result.view) {
      setData({ ...result.view, signedIn: true })
      setChanging(false)
    } else if ('signedOut' in result && result.signedOut) setInvite(true)
    else setError(result.error ?? FAILED.error)
    setPending(null)
  }

  const results = changing ? null : data?.results
  return (
    <section id="enquete" aria-labelledby="titulo-enquete" className="mt-10 scroll-mt-20 rounded-2xl border border-b4 bg-b2 p-6 font-sans max-md:p-5">
      <p className="text-xs tracking-widest text-c5 uppercase">Enquete</p>
      <h2 id="titulo-enquete" className="mt-2 font-display text-3xl font-semibold text-balance text-c1 max-md:text-2xl">
        {question}
      </h2>

      {results ? (
        <Results results={results} options={options} mine={data!.mine} />
      ) : (
        <ul className="mt-5 flex flex-col gap-2">
          {options.map((o) => {
            const mine = data?.mine === o.id
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => choose(o.id)}
                  aria-disabled={pending !== null}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2 text-left text-c1 transition-colors hover:border-c5 ${
                    pending === o.id ? 'border-P4' : mine ? 'border-c5' : 'border-b4'
                  }`}
                >
                  <span className="min-w-0 break-words">{o.text}</span>
                  {(pending === o.id || mine) && <span className="shrink-0 text-sm text-c5">{pending === o.id ? 'Enviando…' : 'Seu voto'}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-c5">
        {/* O traço guarda o lugar do número: nada pula quando ele chega. */}
        <span>{data ? votes(data.total) : '–'}</span>
        {!results && !changing && <span>O resultado aparece depois do seu voto.</span>}
        {data?.results && (
          <button type="button" onClick={() => setChanging(!changing)} className="py-2 underline transition-colors hover:text-c1">
            {changing ? 'Voltar ao resultado' : 'Mudar meu voto'}
          </button>
        )}
      </div>
      <div role="status" className="mt-2 text-sm text-c5 empty:hidden">
        {invite ? <AccountInvite slug={slug} action="Votar" anchor="enquete" /> : error}
      </div>
    </section>
  )
}

function Results({ results, options, mine }: { results: PollResults; options: PollOption[]; mine: string | null }) {
  const text = (id: string) => options.find((o) => o.id === id)?.text ?? ''
  return (
    <>
      <ul className="mt-5 flex flex-col gap-4">
        {results.options.map((o) => (
          <li key={o.id}>
            <span className="flex items-baseline justify-between gap-3 text-c1">
              <span className="min-w-0 break-words">
                {text(o.id)}
                {o.id === mine && <span className="text-sm text-c5"> (seu voto)</span>}
              </span>
              <span className="shrink-0 font-mono">
                {o.percent}%<span className="sr-only"> ({votes(o.count)})</span>
              </span>
            </span>
            <span className="mt-1.5 block h-2 overflow-hidden rounded-sm bg-b3" aria-hidden="true">
              <span className={`block h-full ${o.id === mine ? 'bg-P4' : 'bg-c5/60'}`} style={{ width: `${o.percent}%` }} />
            </span>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 border-t border-b4 pt-4 text-sm font-medium text-c1">Por torcida</h3>
      {results.teams.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-3 text-sm">
          {results.teams.map((t) => (
            <li key={t.name} className="flex gap-3">
              <span className="w-1 shrink-0 rounded-full" style={{ backgroundColor: t.color }} aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-c1">
                  {t.name} <span className="text-c5">· {votes(t.total)}</span>
                </p>
                <p className="mt-0.5 break-words text-c5">
                  {[...t.options]
                    .sort((a, b) => b.percent - a.percent)
                    .filter((o) => o.percent > 0)
                    .map((o) => `${text(o.id)} ${o.percent}%`)
                    .join(' · ')}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-c5">Cada torcida aparece a partir de {MIN_TEAM_VOTES} votos, para não entregar o de ninguém.</p>
      )}
    </>
  )
}
