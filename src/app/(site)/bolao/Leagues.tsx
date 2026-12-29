import Link from 'next/link'
import ScrollToHash from '@/components/ScrollToHash'
import { leaguesOf } from '@/lib/leagues/db'
import { MAX_LEAGUES, standings } from '@/lib/leagues/rules'
import { payload } from '@/lib/payload'
import type { RankRow } from '@/lib/pool/queries'
import { isSubscriber } from '@/lib/subscriber'
import type { Fan } from '@/payload-types'
import { NameForm } from '../liga/forms'

// As ligas de quem está vendo, com a posição em cada uma, e o formulário para criar outra (só assinante).
// Quem não é assinante nem está em liga nenhuma não vê a seção: não há nada para fazer nela.
export default async function Leagues({ fan, ranking }: { fan: Fan | null; ranking: RankRow[] }) {
  if (!fan || fan.blocked) return null
  const leagues = await leaguesOf(await payload(), fan.id)
  const creator = isSubscriber(fan)
  if (!creator && leagues.length === 0) return null

  return (
    <section id="ligas" aria-labelledby="titulo-ligas" className="scroll-mt-6 rounded-2xl border border-b4 bg-b2 p-6 font-sans max-md:p-4">
      <ScrollToHash id="ligas" />
      <h2 id="titulo-ligas" className="font-display text-3xl font-semibold text-c1">
        {leagues.length > 0 ? 'Suas ligas' : 'Crie uma liga com os amigos'}
      </h2>
      <p className="mt-1 mb-4 text-sm text-c5">Uma classificação só da sua turma, com os mesmos palpites do bolão. Entra quem receber o link do convite.</p>

      {leagues.length > 0 && (
        <ul className={`${creator ? 'mb-6 ' : ''}flex flex-col gap-2`}>
          {leagues.map((l) => {
            const position = standings(l.members, ranking).find((r) => r.fanId === fan.id)?.position
            return (
              <li key={l.id}>
                <Link href={`/liga/${l.code}`} className="flex min-h-14 items-center justify-between gap-4 rounded-xl border border-b4 bg-b1 px-4 py-2 transition-colors hover:border-c5">
                  <span className="min-w-0 [word-break:break-word] text-c1">{l.name}</span>
                  <span className="shrink-0 text-right text-sm text-c5">
                    {position ? <strong className="font-mono font-medium text-c1">{position}º</strong> : null} {position ? `de ${l.members.length}` : `${l.members.length} ${l.members.length === 1 ? 'pessoa' : 'pessoas'}`}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {!creator ? null : !fan.handle ? (
        <p className="text-sm text-c5">
          Para criar a sua,{' '}
          <Link href="/conta#nickname" className="text-c1 underline">
            escolha antes o seu nickname
          </Link>
          .
        </p>
      ) : leagues.length >= MAX_LEAGUES ? (
        <p className="text-sm text-c5">Você já está em {MAX_LEAGUES} ligas, o máximo. Saia de uma para criar outra.</p>
      ) : (
        <NameForm />
      )}
    </section>
  )
}
