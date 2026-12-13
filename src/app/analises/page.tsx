import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { analises, SEASON, type Analise } from '@/data/analises'

export const metadata: Metadata = {
  title: `Análises da temporada ${SEASON}`,
  description: 'Todas as análises da Ferrari na temporada, GP por GP, em ordem.',
}

const X_PROFILE = 'https://x.com/criseferrari_'

// Agrupa por etapa, em ordem cronológica (etapa 1 primeiro).
// Como esta página é Server Component, esse cálculo roda no build, não no celular do visitante.
const rounds = Object.values(
  analises.reduce<Record<number, { round: number; gp: string; items: Analise[] }>>((acc, a) => {
    acc[a.round] ??= { round: a.round, gp: a.gp, items: [] }
    acc[a.round].items.push(a)
    return acc
  }, {}),
)
  .sort((a, b) => a.round - b.round)
  .map((r) => ({
    ...r,
    items: [...r.items].sort((a, b) => a.date.localeCompare(b.date)),
  }))

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`)
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    .replace('.', '')

const XIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77zm-1.08 16.18h1.7L7.4 4.73H5.58z" />
  </svg>
)

const roundId = (round: number) => `etapa-${round}`

export default function Analises() {
  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="flex-1">
        <div className="container m-auto px-4 pt-12 max-md:pt-8">
          <Link href="/" className="fade-in font-sans text-sm text-c5 transition-colors hover:text-c1">
            ← Voltar
          </Link>
          <span className="fade-in stagger-1 mt-8 flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
            <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
            Temporada {SEASON}
          </span>
          <h1 className="fade-in stagger-2 mt-2 mb-4 font-display text-7xl font-bold text-balance text-c1 max-md:text-5xl">
            Todas as análises.
          </h1>
          <p className="fade-in stagger-3 max-w-2xl font-sans text-base leading-relaxed text-c5">
            Chegou agora? Aqui está tudo o que analisamos ao longo da temporada, GP por GP, em ordem.
            Comece pela primeira etapa ou pule direto para a corrida que quiser.
          </p>
          <div className="fade-in stagger-3 mt-6 flex flex-wrap items-center gap-4">
            <a
              href={X_PROFILE}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-full bg-c1 px-5 py-2.5 font-sans text-sm font-medium text-b1 transition-colors hover:bg-P1 hover:text-c1"
            >
              <XIcon />
              Seguir no X
            </a>
            <span className="font-mono text-xs text-c5">
              {analises.length} {analises.length === 1 ? 'análise' : 'análises'} · {rounds.length}{' '}
              {rounds.length === 1 ? 'GP' : 'GPs'}
            </span>
          </div>
        </div>

        {rounds.length > 0 && (
          <nav
            aria-label="Ir para o GP"
            className="fade-in stagger-4 sticky top-0 z-10 mt-10 border-y border-b3 bg-b1/90 backdrop-blur"
          >
            <ul className="container m-auto flex scrollbar-none gap-2 overflow-x-auto px-4 py-3">
              {rounds.map((r) => (
                <li key={r.round} className="shrink-0">
                  <a
                    href={`#${roundId(r.round)}`}
                    className="flex items-center gap-2 rounded-full border border-b4 px-4 py-1.5 font-sans text-sm whitespace-nowrap text-c1 transition-colors hover:border-P1 hover:bg-P1"
                  >
                    <span className="font-mono text-xs text-c5">{String(r.round).padStart(2, '0')}</span>
                    {r.gp.replace(/^GP (d[aoe]s? )?/, '')}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="container m-auto flex flex-col gap-14 px-4 py-12 max-md:gap-10 max-md:py-8">
          {rounds.length === 0 && (
            <p className="font-sans text-c5">As análises da temporada vão aparecer aqui em breve.</p>
          )}

          {rounds.map((r, ri) => (
            <section
              key={r.round}
              id={roundId(r.round)}
              aria-labelledby={`${roundId(r.round)}-titulo`}
              className="fade-in scroll-mt-20"
              style={{ '--stagger': Math.min(ri + 5, 8) } as CSSProperties}
            >
              <div className="flex items-baseline gap-4 border-b border-b3 pb-3">
                <span className="font-mono text-xs text-c5">Etapa {String(r.round).padStart(2, '0')}</span>
                <h2
                  id={`${roundId(r.round)}-titulo`}
                  className="font-display text-4xl font-bold text-c1 max-md:text-3xl"
                >
                  {r.gp}
                </h2>
              </div>

              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {r.items.map((a) => (
                  <li key={`${a.date}-${a.url}-${a.text.slice(0, 20)}`}>
                    <article className="flex h-full flex-col rounded-xl border border-b3 bg-b2 p-6">
                      <div className="flex items-center gap-3 font-mono text-xs text-c5">
                        <time dateTime={a.date}>{formatDate(a.date)}</time>
                        {a.tag && (
                          <span className="rounded-full bg-b3 px-2.5 py-0.5 font-sans tracking-widest text-c1 uppercase">
                            {a.tag}
                          </span>
                        )}
                      </div>
                      <p className="mt-4 flex-1 font-sans text-base leading-relaxed whitespace-pre-line text-c1">
                        {a.text}
                      </p>
                      {a.image && (
                        <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-lg bg-b3">
                          <Image
                            src={a.image}
                            alt=""
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 flex items-center gap-2 self-start font-sans text-sm font-medium text-c5 transition-colors hover:text-P4"
                      >
                        <XIcon />
                        Ver no X
                      </a>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  )
}
