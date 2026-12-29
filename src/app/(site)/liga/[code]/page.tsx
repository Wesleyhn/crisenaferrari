import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import HelmetAvatar from '@/components/HelmetAvatar'
import PageIntro from '@/components/PageIntro'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import Share from '@/components/Share'
import { formatDayLong, formatTime } from '@/lib/f1/format'
import { getCurrentSeason } from '@/lib/f1/queries'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { findLeague, membersOf, ownerOf } from '@/lib/leagues/db'
import { MAX_MEMBERS, standings } from '@/lib/leagues/rules'
import { siteUrl } from '@/lib/newsletter/token'
import { payload } from '@/lib/payload'
import { getPool, whoPicked } from '@/lib/pool/queries'
import { POOL_HOOK, POOL_INVITE, closesAt } from '@/lib/pool/score'
import { destroy, leave, remove, renew } from '../actions'
import { ConfirmButton, JoinForm, NameForm } from '../forms'

type Props = { params: Promise<{ code: string }> }

// cache: a página e os metadados pedem a mesma liga, e o banco responde uma vez só.
const getLeague = cache(async (code: string) => findLeague(await payload(), code))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const league = await getLeague((await params).code)
  const robots = { index: false, follow: false } // o link é o convite: não pode cair no Google
  if (!league) return { title: 'Convite não encontrado', robots }
  const title = `Liga ${league.name} no bolão da F1`
  const description = `Entre na liga e mostre quem entende mais que a estratégia da Ferrari. É grátis.`
  return { title, description, robots, openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Crise na Ferrari', title, description } }
}

const card = 'rounded-2xl border border-b4 bg-b2 p-6 max-md:p-4'
const h2 = 'font-display text-3xl font-semibold text-c1'
const mainButton = 'inline-flex h-12 items-center justify-center rounded-xl bg-P4 px-6 font-medium text-c1 max-sm:w-full'

// Quem tem o link vê o nome da liga e quantas pessoas há. Quem está nela aparece só para os membros.
export default async function LeaguePage({ params }: Props) {
  const { code } = await params
  const league = await getLeague(code)
  if (!league) notFound()

  const p = await payload()
  const user = await getAuthUser()
  const fan = user ? await ensureFan(user) : null
  const members = (await membersOf(p, [league.id])).get(league.id) ?? []
  const inside = Boolean(fan) && members.some((m) => m.fanId === fan!.id)
  const owner = members.find((m) => m.fanId === ownerOf(league))
  const people = `${members.length} ${members.length === 1 ? 'pessoa' : 'pessoas'}`

  if (!fan || !inside) {
    const next = `/liga/${code}`
    return (
      <Shell title={league.name} intro={<>{owner ? `${owner.name} chamou você para esta liga do bolão.` : 'Você foi chamado para esta liga do bolão.'} {people} já {members.length === 1 ? 'está' : 'estão'} nela.</>}>
        <section className={`${card} max-w-2xl font-sans`}>
          <h2 className={h2}>{POOL_HOOK}</h2>
          <p className="mt-2 mb-6 text-c5">{POOL_INVITE} O mesmo palpite vale para o ranking geral e para as suas ligas.</p>
          {!fan ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={`/entrar?modo=criar&next=${next}`} className={mainButton}>
                Criar conta e entrar
              </Link>
              <Link href={`/entrar?next=${next}`} className="text-sm text-c1 underline transition-colors hover:text-P4">
                Já tenho conta
              </Link>
            </div>
          ) : fan.blocked ? (
            <p className="text-c5">Sua conta está bloqueada e não participa do bolão. Fale com os ADMs.</p>
          ) : members.length >= MAX_MEMBERS ? (
            <p className="text-c5">Esta liga já está cheia.</p>
          ) : (
            <JoinForm code={code} needsNickname={!fan.handle} />
          )}
          <p className="mt-4 text-xs text-c5">Quem está na liga vê o seu nickname, o seu capacete, os seus pontos e se você já palpitou no GP aberto. O palpite em si só aparece depois do prazo.</p>
        </section>
      </Shell>
    )
  }

  const { open, ranking } = await getPool(p, await getCurrentSeason(), fan.id)
  const rows = standings(members, ranking)
  const picked = open ? await whoPicked(p, open.id, members.map((m) => m.fanId)) : new Set<number>()
  const mine = owner?.fanId === fan.id

  return (
    <Shell title={league.name} intro={<>{people}{owner && `, com ${mine ? 'você' : owner.name} cuidando da liga`}. Valem os mesmos palpites e pontos do bolão.</>}>
      <div className="grid items-start gap-10 font-sans lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="classificacao" className="min-w-0">
          <h2 id="classificacao" className={h2}>
            Classificação
          </h2>
          {open && (
            <p className="mt-1 mb-4 text-sm text-c5">
              {open.name}: {picked.size} de {members.length} já palpitaram. Fecha {formatDayLong(closesAt(open))}, {formatTime(closesAt(open))} (Brasília).
            </p>
          )}
          <table className="mt-4 w-full overflow-hidden rounded-xl bg-b2 text-sm text-c5">
            <caption className="sr-only">Classificação da liga {league.name}</caption>
            <thead>
              <tr className="border-b border-b4 text-left text-xs">
                <th scope="col" className="px-3 py-2 font-normal">#</th>
                <th scope="col" className="py-2 font-normal">Torcedor</th>
                <th scope="col" className="px-2 py-2 text-right font-normal">GPs</th>
                <th scope="col" className="px-3 py-2 text-right font-normal">Pontos</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.fanId} className={`border-b border-b3 last:border-b-0 ${r.fanId === fan.id ? 'bg-P1/20' : ''}`}>
                  <td className="px-3 py-2 font-mono text-c1">{r.position ?? '–'}</td>
                  <th scope="row" className="py-2 text-left font-normal text-c1">
                    <span className="flex items-center gap-3">
                      <HelmetAvatar avatar={r.avatar} className="size-9 shrink-0" />
                      <span className="[word-break:break-word]">
                        {r.name}
                        {r.fanId === fan.id && <span className="text-c5"> (você)</span>} <PrimaOraBadge number={r.founder} short />
                        {open && <span className={`block text-xs ${picked.has(r.fanId) ? 'text-P6' : 'text-c5'}`}>{picked.has(r.fanId) ? 'Já palpitou' : 'Falta palpitar'}</span>}
                      </span>
                    </span>
                  </th>
                  <td className="px-2 py-2 text-right font-mono">{r.races}</td>
                  <td className="px-3 py-2 text-right font-mono text-c1">{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/bolao" className={open && !picked.has(fan.id) ? mainButton : 'inline-flex h-12 items-center justify-center rounded-xl border border-b4 px-6 text-c1 transition-colors hover:border-c5 max-sm:w-full'}>
              {!open ? 'Ver o bolão' : picked.has(fan.id) ? 'Ver ou trocar o meu palpite' : 'Dar o meu palpite'}
            </Link>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="convite" className={card}>
            <h2 id="convite" className={h2}>
              Chame a turma
            </h2>
            <p className="mt-1 mb-4 text-sm text-c5">Quem abrir o link pode entrar na liga, até {MAX_MEMBERS} pessoas. Mande só para quem você quer nela.</p>
            <Share title={`Entre na liga ${league.name} do bolão da F1. Você entende mais que a estratégia da Ferrari?`} url={`${siteUrl()}/liga/${code}`} label="Convidar para a liga" />
          </section>

          {mine && (
            <details className={card}>
              <summary className="cursor-pointer font-display text-2xl font-semibold text-c1">Cuidar da liga</summary>
              <div className="mt-4 flex flex-col gap-6">
                <NameForm code={code} name={league.name} />
                {members.length > 1 && (
                  <div>
                    <h3 className="mb-1 text-sm text-c5">Remover alguém</h3>
                    <ul>
                      {members
                        .filter((m) => m.fanId !== fan.id)
                        .map((m) => (
                          <li key={m.fanId} className="flex flex-wrap items-center justify-between gap-x-4 border-b border-b3 py-1 last:border-b-0">
                            <span className="text-sm text-c1 [word-break:break-word]">{m.name}</span>
                            <ConfirmButton action={remove.bind(null, code, m.fanId)} label="Remover" question="Remover da liga?" yes="Remover" />
                          </li>
                        ))}
                    </ul>
                    <p className="mt-2 text-xs text-c5">Quem tem o link consegue voltar. Para evitar, troque o link depois.</p>
                  </div>
                )}
                <ConfirmButton action={renew.bind(null, code)} label="Trocar o link do convite" question="O link atual para de funcionar. Trocar?" yes="Trocar" />
                <ConfirmButton action={destroy.bind(null, code)} label="Apagar a liga" question="A liga acaba para todos. Os palpites e pontos continuam. Apagar?" yes="Apagar" />
              </div>
            </details>
          )}

          <ConfirmButton
            action={leave.bind(null, code)}
            label="Sair da liga"
            question={!mine ? 'Sair da liga?' : members.length > 1 ? 'Quem entrou primeiro depois de você passa a cuidar da liga. Sair?' : 'Só tem você: a liga acaba. Sair?'}
            yes="Sair"
          />
        </div>
      </div>
    </Shell>
  )
}

function Shell({ title, intro, children }: { title: string; intro: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow="Liga do bolão" title={title}>
          {intro}
        </PageIntro>
        {children}
      </main>
      <Footer />
    </div>
  )
}
