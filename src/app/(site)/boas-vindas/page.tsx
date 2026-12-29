import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import HelmetAvatar from '@/components/HelmetAvatar'
import { editionForRace, helmetOf } from '@/lib/avatars'
import { countryFlag, formatDayLong, formatTime, teamColor } from '@/lib/f1/format'
import { asTeam, getAllDrivers } from '@/lib/f1/queries'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'
import { ferrariLineup } from '@/lib/pool/lineup'
import { MAX_POINTS, closesAt } from '@/lib/pool/score'
import { PATH, currentStep, nextStep, returnTo, stepHref, type Step } from '@/lib/welcome'
import { getWelcome } from '@/lib/welcome-db'
import PickForm from '../bolao/PickForm'
import DriverStep from './DriverStep'
import NicknameStep from './NicknameStep'
import { savePickAndFinish } from './actions'

export const metadata: Metadata = { title: 'Boas-vindas', robots: { index: false } }

const TITLES: Record<Step, string> = {
  1: 'Quem é o seu piloto?',
  2: 'Como a gente te chama?',
  3: 'O seu primeiro palpite.',
}

// O primeiro acesso, em até três passos. Quem escolhe o destino de uma conta nova é /auth/callback.
// Quem já fez tudo e abre este endereço vai para a home.
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ passo?: string; next?: string }> }) {
  const user = await getAuthUser()
  if (!user) redirect(`/entrar?next=${PATH}`)
  const [fan, drivers, { passo, next }] = await Promise.all([ensureFan(user), getAllDrivers(), searchParams])
  const { race, state } = await getWelcome(await payload(), fan)
  // Veio de um post ou do bolão: só o piloto, e de volta para lá.
  const back = returnTo(next)
  if (back && (fan.blocked || state.hasDriver)) redirect(back)
  const step = fan.blocked ? null : back ? 1 : currentStep(passo, state)
  if (!step) redirect('/')

  const total = state.canPick ? 3 : 2
  const grid = drivers.flatMap((d) => {
    const helmet = helmetOf(d.slug)
    return helmet ? [{ id: d.id, name: d.lastName, helmet, color: teamColor(asTeam(d.team)?.color) }] : []
  })
  const main = fan.favoriteDriver && typeof fan.favoriteDriver === 'object' ? fan.favoriteDriver.id : (fan.favoriteDriver ?? null)
  const edition = race && editionForRace(race.slug)

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex-1 px-4 py-10 font-sans max-md:py-6">
        <p className="text-xs tracking-widest text-c5 uppercase">
          {back ? 'Falta só isto' : `Passo ${step} de ${total}`}
        </p>
        {!back && (
          <div className="mt-3 flex gap-2" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`h-1 w-16 rounded-full ${i < step ? 'bg-P4' : 'bg-b4'}`} />
            ))}
          </div>
        )}

        {/* key: a entrada suave se repete a cada passo */}
        <div key={step} className="motion-safe:animate-menu-in">
          <h1 className="mt-6 font-display text-6xl leading-none font-bold text-balance text-c1 max-md:text-4xl">{TITLES[step]}</h1>
          <div className="mt-4 mb-8 max-w-2xl text-c5">
            {back && <p>A equipe dele é a sua torcida no bolão e nas enquetes, e o capacete dele vira o seu avatar. Depois você volta para onde estava; em Minha conta dá para mudar.</p>}
            {step === 1 && !back && <p>Os números dele aparecem na sua página inicial, e o capacete dele vira o seu avatar. A equipe dele é a sua torcida no bolão; em Minha conta dá para mudar e seguir mais pilotos.</p>}
            {step === 2 && <p>O nickname é o seu nome no bolão, nos comentários e no seu perfil. O seu nome de verdade e o seu e-mail nunca aparecem para os outros.</p>}
            {step === 3 && race && (
              <>
                <p>
                  <strong className="font-medium text-c1">
                    {countryFlag(race.country)} {race.name}.
                  </strong>{' '}
                  Vale até {MAX_POINTS} pontos. Dá para trocar até {formatDayLong(closesAt(race))}, {formatTime(closesAt(race))} (Brasília).
                </p>
                {edition && (
                  <p className="mt-4 flex items-center gap-3 text-sm">
                    <HelmetAvatar avatar={edition.value} className="size-12 shrink-0" />
                    <span>
                      Quem palpitar ganha o capacete <strong className="font-medium text-c1">{edition.label}</strong>.
                    </span>
                  </p>
                )}
              </>
            )}
          </div>

          {step === 1 && <DriverStep drivers={grid} value={main} next={back} />}
          {step === 2 && <NicknameStep value={fan.handle ?? ''} />}
          {step === 3 && race && (
            <div className="max-w-2xl">
              <PickForm
                raceId={race.id}
                drivers={drivers.map((d) => {
                  const team = asTeam(d.team)?.name
                  return { id: d.id, label: `${d.firstName} ${d.lastName}${team ? ` (${team})` : ''}` }
                })}
                ferraris={ferrariLineup(drivers).map((d) => ({ id: d.id, name: d.lastName }))}
                pick={null}
                submit={savePickAndFinish}
              />
            </div>
          )}
        </div>

        <p className="mt-6 flex gap-6 text-sm text-c5">
          {step > 1 && (
            <Link href={stepHref((step - 1) as Step)} className="underline transition-colors hover:text-c1">
              Voltar
            </Link>
          )}
          <Link href={back ?? stepHref(nextStep(step, state))} className="underline transition-colors hover:text-c1">
            {step === 3 ? 'Deixar para depois' : 'Pular por enquanto'}
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  )
}
