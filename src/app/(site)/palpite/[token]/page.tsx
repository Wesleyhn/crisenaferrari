import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import HelmetAvatar from '@/components/HelmetAvatar'
import { countryFlag, formatDayLong, formatTime } from '@/lib/f1/format'
import { POOL_HOOK, closesAt } from '@/lib/pool/score'
import { getSharedPick } from '@/lib/pool/shared-pick'

type Props = { params: Promise<{ token: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params
  const shared = await getSharedPick(token)
  if (!shared) return { title: 'Página não encontrada', robots: { index: false } }
  const title = `O palpite de ${shared.name} para o ${shared.race.name}`
  const image = { url: `/palpite/${token}/imagem?v=${shared.version}`, width: 1200, height: 630, alt: title }
  return {
    title,
    description: POOL_HOOK,
    robots: { index: false }, // o link é de quem compartilhou: não vai para o Google
    openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Crise na Ferrari', title, description: POOL_HOOK, images: [image] },
  }
}

// Onde cai quem abre o link de um palpite: o palpite da pessoa e o convite para fazer o seu.
export default async function SharedPickPage({ params }: Props) {
  const shared = await getSharedPick((await params).token)
  if (!shared) notFound()
  const { race, open } = shared
  const rows = [
    ...shared.podium.map((name, i) => ({ label: `${i + 1}º lugar`, value: name })),
    { label: 'Larga em 1º', value: shared.pole },
    { label: 'Tamanho da crise', value: shared.ferraris.join(' · ') },
  ]

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto max-w-2xl flex-1 px-4 py-12 font-sans max-md:py-8">
        <div className="fade-in stagger-1 flex items-center gap-4">
          <HelmetAvatar avatar={shared.avatar} className="size-20 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm text-c5">
              Bolão · {countryFlag(race.country)} {race.name}
            </p>
            <h1 className="font-display text-4xl font-bold break-words text-c1 max-md:text-3xl">O palpite de {shared.name}</h1>
          </div>
        </div>

        <dl className="fade-in stagger-2 mt-8 rounded-2xl border border-b4 bg-b2 px-6 py-2 max-md:px-4">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-4 border-b border-b3 py-3 last:border-b-0">
              <dt className="shrink-0 text-sm text-c5">{r.label}</dt>
              <dd className="text-right font-medium text-c1">{r.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="convite" className="fade-in stagger-3 mt-10">
          <h2 id="convite" className="font-display text-4xl font-bold text-balance text-c1 max-md:text-3xl">
            {POOL_HOOK}
          </h2>
          <p className="mt-2 text-c5">
            {open
              ? `Ferrarista ou rival, dê o seu palpite até ${formatDayLong(closesAt(race))}, ${formatTime(closesAt(race))} (Brasília). É grátis.`
              : 'Os palpites deste GP já fecharam. O próximo espera por você, e é grátis.'}
          </p>
          <Link href="/bolao" className="mt-5 inline-flex h-12 items-center justify-center rounded-xl bg-P4 px-8 font-medium text-c1 max-sm:w-full">
            {open ? 'Dar o meu palpite' : 'Ver o bolão'}
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  )
}
