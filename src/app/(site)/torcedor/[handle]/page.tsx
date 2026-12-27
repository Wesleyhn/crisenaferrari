import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import HelmetAvatar from '@/components/HelmetAvatar'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import { getCurrentSeason } from '@/lib/f1/queries'
import { buildFanProfile, getPublicFan } from '@/lib/fan-profile'
import { payload } from '@/lib/payload'
import { getPool } from '@/lib/pool/queries'

type Props = { params: Promise<{ handle: string }> }

// Gerada a cada visita: quem desativa o perfil some na hora, sem esperar cache.
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const fan = await getPublicFan((await params).handle)
  if (!fan) return { title: 'Página não encontrada', robots: { index: false } }
  const title = `@${fan.handle} · Torcedor`
  const description = `Os pilotos, o carro no WEC e a posição de @${fan.handle} no bolão do Crise na Ferrari.`
  return {
    title,
    description,
    robots: { index: false }, // quem tem o link vê, mas o perfil não aparece no Google
    // A imagem da prévia vem de opengraph-image.tsx, nesta mesma pasta.
    openGraph: { type: 'profile', locale: 'pt_BR', siteName: 'Crise na Ferrari', title, description },
  }
}

const boxClass = 'rounded-2xl border border-b4 bg-b2'
const labelClass = 'font-sans text-xs tracking-widest text-c5 uppercase'

export default async function FanPage({ params }: Props) {
  const fan = await getPublicFan((await params).handle)
  if (!fan) notFound()

  const season = await getCurrentSeason()
  const [me, pool] = await Promise.all([buildFanProfile(fan), getPool(await payload(), season, null)])
  const ranked = pool.ranking.find((r) => r.fanId === fan.id)
  const d = me.driver

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto max-w-2xl flex-1 px-4 py-12 max-md:py-8">
        <div className="fade-in stagger-1 flex items-center gap-5">
          <HelmetAvatar avatar={me.avatar} className="size-24 shrink-0 max-md:size-20" />
          <div className="min-w-0">
            <p className={labelClass}>Torcedor · Crise na Ferrari</p>
            <h1 className="mt-1 font-display text-5xl leading-none font-bold text-c1 [overflow-wrap:anywhere] max-md:text-4xl">
              @{me.nickname}
            </h1>
            {me.founderNumber && (
              <Link href="/#prima-ora" className="mt-2 inline-block">
                <PrimaOraBadge number={me.founderNumber} />
              </Link>
            )}
            {me.fanSince && <p className="mt-2 font-sans text-c5">Acompanha a F1 desde {me.fanSince}</p>}
          </div>
        </div>

        <div className="fade-in stagger-2 mt-10 flex flex-col gap-4">
          {d && (
            <Link
              href={`/pilotos/${d.slug}`}
              className={`${boxClass} group flex overflow-hidden transition-colors hover:border-c5`}
              style={{ borderTopColor: d.color, borderTopWidth: 4 }}
            >
              <div className="relative w-44 shrink-0 max-md:w-32" style={{ background: `linear-gradient(160deg, ${d.color}55, transparent 70%)` }}>
                {d.headshotUrl && <Image src={d.headshotUrl} alt="" fill sizes="176px" className="object-contain object-bottom" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-6 max-md:p-4">
                <span className={labelClass}>Piloto principal</span>
                <span className="font-display text-4xl leading-none font-bold text-c1 uppercase max-md:text-3xl">{d.lastName}</span>
                {d.team && <span className="font-sans text-sm text-c5">{d.team}</span>}
                {d.position && (
                  <span className="mt-2 font-mono text-c1">
                    {d.position} · {d.points} pts
                  </span>
                )}
              </div>
            </Link>
          )}

          {(me.otherDrivers.length > 0 || me.wecCar) && (
            <ul className="grid gap-3 font-sans sm:grid-cols-2">
              {me.otherDrivers.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={`/pilotos/${o.slug}`}
                    className={`${boxClass} flex h-full items-center justify-between gap-3 px-4 py-3 text-c1 transition-colors hover:border-c5`}
                    style={{ borderLeftColor: o.color, borderLeftWidth: 4 }}
                  >
                    <span>
                      <span className="block text-xs text-c5">Também acompanha</span>
                      {o.name}
                    </span>
                    <span className="font-mono">{o.position ?? ''}</span>
                  </Link>
                </li>
              ))}
              {me.wecCar && (
                <li>
                  <Link
                    href="/wec"
                    className={`${boxClass} flex h-full items-center justify-between gap-3 border-l-P1 px-4 py-3 text-c1 transition-colors hover:border-c5`}
                    style={{ borderLeftWidth: 4 }}
                  >
                    <span>
                      <span className="block text-xs text-c5">Carro no WEC</span>
                      {me.wecCar.team ?? 'Ferrari'}
                    </span>
                    <span className="font-mono text-xl">#{me.wecCar.number}</span>
                  </Link>
                </li>
              )}
            </ul>
          )}

          {ranked && (
            <Link href="/bolao" className={`${boxClass} flex items-center justify-between gap-4 p-6 transition-colors hover:border-c5 max-md:p-4`}>
              <span>
                <span className={`block ${labelClass}`}>Bolão {season}</span>
                <span className="mt-1 block font-display text-3xl font-bold text-c1">{ranked.position}º lugar</span>
              </span>
              <span className="font-mono text-2xl text-c1">
                {ranked.points} <span className="text-sm text-c5">pts</span>
              </span>
            </Link>
          )}

          {!d && me.otherDrivers.length === 0 && !me.wecCar && !ranked && (
            <p className={`${boxClass} p-6 font-sans text-c5`}>@{me.nickname} ainda não escolheu pilotos.</p>
          )}
        </div>

        <p className="mt-10 font-sans text-sm text-c5">
          Quer um perfil assim?{' '}
          <Link href="/conta" prefetch={false} className="text-c1 underline">
            Crie o seu
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  )
}
