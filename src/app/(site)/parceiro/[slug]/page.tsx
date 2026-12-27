import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import HelmetAvatar from '@/components/HelmetAvatar'
import { AVATARS } from '@/lib/avatars'
import { formatDayLong, formatTime } from '@/lib/f1/format'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { findPartner, hasClaimed } from '@/lib/partners/claim'
import { partnerState } from '@/lib/partners/state'
import { payload } from '@/lib/payload'
import { xUrl } from '@/lib/x-handle'
import ClaimButton from './ClaimButton'

type Props = { params: Promise<{ slug: string }> }

// cache: a página e os metadados pedem o mesmo parceiro, e o banco responde uma vez só.
const getPartner = cache(async (slug: string) => findPartner(await payload(), slug))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const partner = await getPartner((await params).slug)
  if (!partner) return { title: 'Página não encontrada', robots: { index: false } }
  const title = `${AVATARS[partner.helmet].label}, o capacete de quem vem do ${partner.name}`
  const description = 'Crie sua conta grátis no Crise na Ferrari, pegue o capacete exclusivo e entre no bolão da F1.'
  return {
    title,
    description,
    robots: { index: false }, // o link é do parceiro: não faz sentido achar pelo Google
    openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Crise na Ferrari', title, description },
  }
}

const mainButton = 'inline-flex h-12 items-center justify-center rounded-xl bg-P4 px-8 font-medium text-c1 max-sm:w-full'
const sideLink = 'text-sm text-c1 underline transition-colors hover:text-P4'

export default async function PartnerPage({ params }: Props) {
  const partner = await getPartner((await params).slug)
  if (!partner) notFound()

  const user = await getAuthUser()
  const fan = user ? await ensureFan(user) : null
  const claimed = fan ? await hasClaimed(await payload(), partner.id, fan.id) : false
  const ended = partnerState(partner) === 'ended'
  const helmet = AVATARS[partner.helmet].label
  const next = encodeURIComponent(`/parceiro/${partner.slug}`)

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex flex-1 items-center px-4 py-12 max-md:py-8">
        <div className="m-auto grid max-w-4xl items-center gap-12 max-md:gap-8 md:grid-cols-[auto_1fr]">
          <HelmetAvatar avatar={partner.helmet} className="fade-in stagger-1 size-80 max-lg:size-64 max-md:m-auto max-md:size-52" />
          <div className="fade-in stagger-2 font-sans text-c5">
            <p className="flex items-center gap-3 text-xs tracking-widest uppercase">
              <span className="size-2 shrink-0 rounded-full bg-P4" aria-hidden="true" />
              Crise na Ferrari × {partner.name}
            </p>
            <h1 className="mt-2 font-display text-7xl leading-none font-bold text-balance text-c1 max-md:text-5xl">{helmet}</h1>
            <p className="mt-4 leading-relaxed">
              Capacete exclusivo de quem vem do{' '}
              {partner.handle ? (
                <a href={xUrl(partner.handle)} target="_blank" rel="noopener noreferrer" className="text-c1 underline">
                  {partner.name}
                </a>
              ) : (
                <strong className="text-c1">{partner.name}</strong>
              )}
              . Ele aparece ao lado do seu nickname no bolão, nos comentários e no seu perfil.
            </p>

            <div className="mt-8">
              {claimed ? (
                <>
                  <p className="mb-4 text-lg font-medium text-c1">É seu! O {helmet} já está na sua coleção.</p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                    <Link href="/conta#capacete" className={mainButton}>
                      Ver em Minha conta
                    </Link>
                    <Link href="/bolao" className={sideLink}>
                      Dar o meu palpite no bolão
                    </Link>
                  </div>
                </>
              ) : ended ? (
                <>
                  <p className="mb-4 text-c1">Esta parceria terminou em {formatDayLong(partner.endsAt)}. Quem pegou o capacete continua com ele.</p>
                  <Link href="/bolao" className={mainButton}>
                    Conhecer o bolão
                  </Link>
                </>
              ) : fan ? (
                <ClaimButton slug={partner.slug} />
              ) : (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                  <Link href={`/entrar?modo=criar&next=${next}`} className={mainButton}>
                    Criar conta e pegar
                  </Link>
                  <Link href={`/entrar?next=${next}`} className={sideLink}>
                    Já tenho conta
                  </Link>
                </div>
              )}
              {!claimed && !ended && (
                <p className="mt-4 text-xs">
                  Grátis, até {formatDayLong(partner.endsAt)}, {formatTime(partner.endsAt)} (Brasília).
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
