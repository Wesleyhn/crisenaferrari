'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { MeResponse } from '@/app/api/me/route'
import HelmetAvatar from '@/components/HelmetAvatar'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import PartnersSection from '@/components/home/PartnersSection'
import { AVATARS } from '@/lib/avatars'
import { MAX_DRIVERS } from '@/lib/fan-limits'
import { useSessionState } from '@/lib/use-signed-in'

// Cartão "Seu piloto" da home. Logado: os dados do seu piloto. Visitante: o convite para criar conta.
// A home é estática, então os dados pessoais são pedidos pelo navegador a /api/me.
export default function MyDriverCard() {
  const session = useSessionState() // null = ainda não sabemos (servidor / primeira pintura)
  const signedIn = session === true
  const [me, setMe] = useState<MeResponse | null>(null)

  useEffect(() => {
    if (!signedIn) return
    let active = true // evita atualizar a tela se o componente sair antes da resposta
    fetch('/api/me', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<MeResponse>) : null))
      .then((data) => active && setMe(data))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [signedIn])

  if (session === false) return <GuestInvite />
  if (!signedIn || !me) return null

  // Logado, mas sem piloto principal: convite para completar o perfil (e o resto que já escolheu).
  if (!me.driver) {
    return (
      <>
        <section className="fade-in container m-auto mb-12 px-4">
          <Link
            href="/conta"
            className="flex items-center justify-between gap-4 rounded-2xl border border-b4 bg-b2 p-6 font-sans transition-colors hover:border-c5"
          >
            <span className="flex items-center gap-4 text-c5">
              <HelmetAvatar avatar={me.avatar} className="size-10 shrink-0" />
              <span>
                <strong className="text-c1">Forza, {me.firstName}!</strong> Escolha seu piloto principal para
                acompanhar ele aqui.
              </span>
            </span>
            <span className="text-c1" aria-hidden="true">
              →
            </span>
          </Link>
          <Extras me={me} />
        </section>
        <PartnersSection partners={me.partners} mainAbout={[]} />
      </>
    )
  }

  const d = me.driver
  const result = d.lastRace && /^\d+$/.test(d.lastRace.result) ? `P${d.lastRace.result}` : d.lastRace?.result
  const stats = [
    { label: 'Campeonato', value: d.position ?? '–' },
    { label: 'Pontos', value: d.points ?? '0' },
    { label: 'Vitórias', value: String(d.wins) },
    { label: 'Pódios', value: String(d.podiums) },
  ]

  return (
    <>
      <section className="fade-in container m-auto mb-12 px-4" aria-labelledby="seu-piloto">
        <div
          className="relative overflow-hidden rounded-2xl border border-b4 bg-b2"
          style={{ borderTopColor: d.color, borderTopWidth: 4 }}
        >
          <div className="flex items-stretch gap-6 max-md:flex-col max-md:gap-0">
            {/* Foto com o número do piloto ao fundo, na cor da equipe */}
            <div
              className="relative aspect-square w-56 shrink-0 max-md:w-full max-md:max-h-64"
              style={{ background: `linear-gradient(160deg, ${d.color}55, transparent 70%)` }}
            >
              {d.number != null && (
                <span
                  className="absolute top-2 left-4 font-display text-8xl font-bold opacity-30"
                  style={{ color: d.color }}
                  aria-hidden="true"
                >
                  {d.number}
                </span>
              )}
              {d.headshotUrl && (
                <Image src={d.headshotUrl} alt="" fill sizes="(max-width: 768px) 100vw, 224px" className="object-contain object-bottom" />
              )}
            </div>

            <div className="flex flex-1 flex-col justify-center gap-4 p-6 max-md:pt-4">
              <div>
                {me.founderNumber && (
                  <Link href="/#prima-ora" className="mb-3 inline-block">
                    <PrimaOraBadge number={me.founderNumber} />
                  </Link>
                )}
                <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
                  <HelmetAvatar avatar={me.avatar} className="size-7 shrink-0" />
                  <span>
                    Seu piloto · Forza, {me.firstName}!
                    {me.fanSince && <span className="normal-case tracking-normal"> · acompanha a F1 desde {me.fanSince}</span>}
                  </span>
                </span>
                <h2 id="seu-piloto" className="mt-1 font-display text-5xl leading-none font-bold text-c1 uppercase max-md:text-4xl">
                  <span className="block text-2xl font-medium text-c5 normal-case">{d.firstName}</span>
                  {d.lastName}
                </h2>
                {d.team && <p className="mt-1 font-sans text-sm text-c5">{d.team}</p>}
              </div>

              <dl className="grid grid-cols-4 gap-3 max-md:grid-cols-2">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-xl border border-b4 bg-b1 px-3 py-2">
                    <dt className="font-sans text-[11px] tracking-wider text-c5 uppercase">{s.label}</dt>
                    <dd className="font-mono text-xl text-c1">{s.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-sans text-sm">
                {d.lastRace ? (
                  <Link href={`/gp/${d.lastRace.slug}`} className="text-c5 transition-colors hover:text-c1">
                    Última corrida: <span className="text-c1">{d.lastRace.name}</span> ·{' '}
                    <span className="font-mono text-c1">{result}</span>
                  </Link>
                ) : (
                  <span className="text-c5">Ainda sem corridas nesta temporada.</span>
                )}
                <span className="flex gap-4">
                  <Link href={`/pilotos/${d.slug}`} className="text-c1 underline transition-colors hover:text-P4">
                    Ver piloto
                  </Link>
                  <Link href="/conta" className="text-c5 underline transition-colors hover:text-c1">
                    Trocar
                  </Link>
                </span>
              </div>
            </div>
          </div>
        </div>
        <Extras me={me} />
      </section>
      <PartnersSection partners={me.partners} mainAbout={[d.lastName, ...(d.team ? [d.team] : [])]} />
    </>
  )
}

// Embaixo do card principal: os outros pilotos e o carro do WEC (se o torcedor escolheu).
function Extras({ me }: { me: MeResponse }) {
  const car = me.wecCar
  if (me.otherDrivers.length === 0 && !car) return null

  return (
    <div className="mt-3 flex flex-wrap gap-3 font-sans text-sm">
      <span className="w-full text-xs tracking-widest text-c5 uppercase">Também acompanha</span>
      {me.otherDrivers.map((o) => (
        <Link
          key={o.slug}
          href={`/pilotos/${o.slug}`}
          className="flex min-w-52 flex-1 items-center gap-3 rounded-xl border border-b4 bg-b2 px-4 py-3 transition-colors hover:border-c5"
          style={{ borderLeftColor: o.color, borderLeftWidth: 4 }}
        >
          <span className="flex-1">
            <span className="block text-c1">{o.name}</span>
            <span className="block text-xs text-c5">{o.points ? `${o.points} pts` : 'Sem pontos ainda'}</span>
          </span>
          <span className="font-mono text-lg text-c1">{o.position ?? '–'}</span>
        </Link>
      ))}
      {car && (
        <Link
          href="/wec"
          className="flex min-w-52 flex-1 items-center gap-3 rounded-xl border border-b4 border-l-P1 bg-b2 px-4 py-3 transition-colors hover:border-c5"
          style={{ borderLeftWidth: 4 }}
        >
          <span className="font-mono text-2xl text-c1">#{car.number}</span>
          <span className="flex-1">
            <span className="block text-c1">
              WEC{car.model ? ` · ${car.model}` : ''}
            </span>
            <span className="block text-xs text-c5">
              {car.lastResult
                ? `${car.lastResult.name}: ${car.lastResult.result}`
                : car.crew.length > 0
                  ? car.crew.join(' · ')
                  : 'Temporada ainda não começou'}
            </span>
          </span>
        </Link>
      )}
    </div>
  )
}

// Para quem não entrou: mostra o que a conta dá, com uma prévia apagada do card do piloto.
const PREVIEW = ['Campeonato', 'Pontos', 'Vitórias', 'Pódios']
const PERKS = [
  'Posição, pontos, vitórias e pódios do seu piloto, aqui na home',
  `Até ${MAX_DRIVERS} pilotos e o seu carro da Ferrari no WEC`,
  'O capacete do seu piloto como avatar e, se quiser, os posts por e-mail',
]

function GuestInvite() {
  return (
    <section className="fade-in container m-auto mb-12 px-4" aria-labelledby="convite-conta">
      <div className="overflow-hidden rounded-2xl border border-b4 border-t-P4 bg-b2" style={{ borderTopWidth: 4 }}>
        <div className="flex items-stretch gap-6 max-md:flex-col max-md:gap-0">
          {/* Prévia: os capacetes e um card de piloto "embaçado" */}
          <div className="relative flex w-72 shrink-0 flex-col justify-center gap-4 bg-gradient-to-b from-P1/30 to-transparent p-6 max-md:w-full">
            <div className="flex -space-x-3" aria-hidden="true">
              {Object.keys(AVATARS)
                .slice(0, 5)
                .map((key) => (
                  <HelmetAvatar key={key} avatar={key} className="size-12 rounded-full ring-2 ring-b2" />
                ))}
            </div>
            <dl className="grid grid-cols-2 gap-2 select-none" aria-hidden="true">
              {PREVIEW.map((label) => (
                <div key={label} className="rounded-xl border border-b4 bg-b1 px-3 py-2">
                  <dt className="font-sans text-[10px] tracking-wider text-c5 uppercase">{label}</dt>
                  <dd className="font-mono text-lg text-c1 blur-[5px]">{label === 'Campeonato' ? 'P1' : '88'}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-1 flex-col justify-center gap-4 p-6 max-md:pt-2">
            <div>
              <span className="font-sans text-xs tracking-widest text-c5 uppercase">Conta de torcedor · grátis</span>
              <h2 id="convite-conta" className="mt-1 font-display text-4xl leading-none font-bold text-c1 uppercase max-md:text-3xl">
                Acompanhe o seu piloto aqui
              </h2>
            </div>
            <ul className="flex flex-col gap-2 font-sans text-sm text-c5">
              {PERKS.map((perk) => (
                <li key={perk} className="flex gap-2">
                  <span className="text-P4" aria-hidden="true">
                    ✓
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-4 font-sans text-sm">
              <Link
                href="/entrar?modo=criar"
                className="flex h-11 items-center rounded-xl bg-P4 px-5 font-medium text-c1 transition-opacity hover:opacity-90"
              >
                Criar conta grátis
              </Link>
              <Link href="/entrar" className="text-c5 underline transition-colors hover:text-c1">
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
