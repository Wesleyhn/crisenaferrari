import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import HashScroll from '@/components/HashScroll'
import HelmetAvatar from '@/components/HelmetAvatar'
import PageIntro from '@/components/PageIntro'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import SectionNav from '@/components/SectionNav'
import { ensureFan, getAuthUser, isStaff } from '@/lib/fans'
import { DEFAULT_AVATAR, DRIVER_AVATAR, WEC_CAR_NUMBERS, avatarOptions, helmetOf, isDriverHelmet } from '@/lib/avatars'
import { canUseAvatar } from '@/lib/collection'
import { getCollection, getDriverLock } from '@/lib/collection-db'
import { getAllDrivers } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'
import { getWecCars, getWecSeason } from '@/lib/wec/queries'
import { DeleteAccountForm, ProfileForm } from '../AccountForms'
import { signOut } from '../actions'
import Card from '../Card'
import GroupAccess from '../GroupAccess'
import InstallApp from '../InstallApp'
import PrimaOra from '../PrimaOra'
import PublicProfile from '../PublicProfile'

export const metadata: Metadata = {
  title: 'Minha conta',
  robots: { index: false },
}

// Página privada: lê os cookies da sessão, então é gerada a cada visita (dinâmica).
export default async function AccountPage() {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta')

  const [fan, staff] = await Promise.all([ensureFan(user), isStaff(user)])
  const p = await payload()
  const main = fan.favoriteDriver && typeof fan.favoriteDriver === 'object' ? fan.favoriteDriver : null
  // Buscas que não dependem umas das outras saem juntas: a espera é a da mais lenta, e não a soma.
  const [collection, lock, allDrivers, { docs: teams }, wecCars] = await Promise.all([
    getCollection(p, fan),
    getDriverLock(p, fan, main),
    getAllDrivers(),
    p.find({ collection: 'teams', sort: 'name', pagination: false, depth: 0, select: { name: true, color: true, xPages: true } }),
    getWecSeason().then(getWecCars),
  ])
  const drivers = allDrivers.map((d) => ({ id: d.id, label: `${d.firstName} ${d.lastName}`, helmet: helmetOf(d.slug) ?? null, lastName: d.lastName, xPages: d.xPages, team: d.team }))
  const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : typeof v === 'number' ? v : null)

  // Carros do WEC: com o cadastro da temporada, mostra a equipe; sem cadastro, só o número.
  const cars = WEC_CAR_NUMBERS.map((number) => ({
    number,
    label: wecCars.find((c) => String(c.number) === number)?.team ?? 'Ferrari',
  }))

  const savedAvatar = isDriverHelmet(fan.avatar) ? DRIVER_AVATAR : (fan.avatar ?? DEFAULT_AVATAR)
  const nav = [
    { id: 'pilotos', label: 'Pilotos e equipe' },
    { id: 'capacete', label: 'Capacete' },
    { id: 'dados', label: 'Seus dados' },
    { id: 'wec', label: 'Carro no WEC' },
    { id: 'emails', label: 'Novidades por e-mail' },
    ...(fan.blocked ? [] : [{ id: 'grupo', label: 'Grupo do WhatsApp' }]),
    ...(fan.founderNumber && !fan.blocked ? [{ id: 'prima-ora', label: 'Prima Ora' }] : []),
    ...(fan.blocked ? [] : [{ id: 'compartilhar', label: 'Perfil para compartilhar' }]),
    { id: 'app', label: 'Instalar o app' },
    { id: 'seguranca', label: 'Senha e conta' },
  ]

  return (
    <>
      <Header still />
      <HashScroll />
      <main className="container m-auto px-4 py-12 max-lg:max-w-2xl">
        <PageIntro eyebrow="Conta de torcedor" title={`Forza, ${fan.displayName.split(' ')[0]}!`} still>
          Entrou como <span className="break-words text-c1">{user.email ?? 'torcedor'}</span>. Só você vê o seu e-mail e o seu nome.
        </PageIntro>

        {fan.blocked && (
          <p role="alert" className="mb-6 rounded-xl border border-P4/50 bg-P4/10 px-4 py-3 font-sans text-sm text-c1">
            Sua conta foi bloqueada pelos ADMs.
          </p>
        )}

        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-10">
          <SectionNav items={nav} variant="bar" label="Minha conta" />

          {/* Só no desktop: quem é você, atalhos para cada bloco e sair. Fica parado enquanto a página rola. */}
          <aside className="sticky top-6 flex max-h-[calc(100dvh-3rem)] flex-col gap-6 overflow-y-auto max-lg:hidden">
            <div className="flex items-center gap-3">
              <HelmetAvatar avatar={fan.avatar} className="size-14 shrink-0" />
              <div className="min-w-0 font-sans text-sm">
                <p className="truncate font-medium text-c1">{fan.handle ? `@${fan.handle}` : 'Sem nickname'}</p>
                {main && <p className="truncate text-c5">{`${main.firstName} ${main.lastName}`}</p>}
                <PrimaOraBadge number={fan.founderNumber} short />
              </div>
            </div>
            <SectionNav items={nav} variant="side" label="Minha conta" />
            {staff && (
              <Link
                href="/admin"
                prefetch={false}
                className="rounded-xl bg-P1 px-4 py-3 text-center font-sans text-sm font-medium text-c1 transition-colors hover:bg-P2"
              >
                Painel administrativo
              </Link>
            )}
            <SignOut className="px-4" />
          </aside>

          <div className="flex max-w-4xl min-w-0 flex-col gap-6">
            {staff && (
              <Link
                href="/admin"
                prefetch={false}
                className="group flex items-center justify-between gap-4 rounded-2xl bg-P1 p-6 transition-colors hover:bg-P2 lg:hidden"
              >
                <span>
                  <span className="block font-sans text-xs tracking-widest text-c1/80 uppercase">Você é da equipe do site</span>
                  <span className="mt-1 block font-display text-2xl font-bold text-c1 uppercase">Abrir o painel administrativo</span>
                  <span className="mt-1 block font-sans text-sm text-c1/80">Posts, torcedores e dados da F1 e do WEC.</span>
                </span>
                <span aria-hidden="true" className="font-sans text-2xl text-c1 transition-transform group-hover:translate-x-1">→</span>
              </Link>
            )}

            <ProfileForm
              values={{
                nickname: fan.handle ?? '',
                displayName: fan.displayName,
                favoriteDriver: idOf(fan.favoriteDriver),
                favoriteTeam: idOf(fan.favoriteTeam),
                otherDrivers: (fan.otherDrivers ?? []).map(idOf).filter((id): id is number => id !== null),
                wecCar: fan.wecCar ?? null,
                avatar: savedAvatar,
                fanSince: fan.fanSince ?? null,
                newsletter: Boolean(fan.newsletter),
                newsletterTopic: fan.newsletterTopic ?? 'all',
              }}
              drivers={drivers}
              teams={teams}
              cars={cars}
              // Os livres e o Oro; as edições especiais vão na coleção, inclusive as que faltam ganhar,
              // e o do piloto tem um cartão só dele no formulário.
              avatars={avatarOptions.filter((a) => canUseAvatar(a.value, { founderNumber: fan.founderNumber, won: [] }))}
              collection={collection.items}
              lock={lock}
            />

            {!fan.blocked && (
              <div className={`grid gap-6 ${fan.founderNumber ? 'xl:grid-cols-2' : ''}`}>
                <Card id="grupo" title="Grupo do WhatsApp">
                  <GroupAccess />
                </Card>
                {fan.founderNumber && (
                  <Card id="prima-ora" title="Prima Ora" className="border-P5/40">
                    <PrimaOra number={fan.founderNumber} nickname={fan.handle ?? null} listed={Boolean(fan.founderPublicAt)} />
                  </Card>
                )}
              </div>
            )}

            {!fan.blocked && (
              <Card id="compartilhar" title="Perfil para compartilhar">
                <PublicProfile nickname={fan.handle ?? null} active={Boolean(fan.publicProfileAt)} />
              </Card>
            )}

            <Card id="app" title="Instalar o app">
              <InstallApp />
            </Card>

            <Card id="seguranca" title="Senha e conta">
              <Link
                href="/conta/senha"
                className="flex items-center justify-between gap-4 rounded-xl border border-b4 bg-b2 px-4 py-3 font-sans text-sm text-c1 transition-colors hover:border-c5"
              >
                <span>
                  <span className="block font-medium">Senha</span>
                  <span className="block text-c5">Crie ou troque a senha para entrar sem esperar e-mail.</span>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
              <details className="mt-6 font-sans">
                <summary className="cursor-pointer text-sm text-c5 hover:text-c1">Apagar minha conta</summary>
                <div className="mt-4 max-w-lg">
                  <DeleteAccountForm />
                </div>
              </details>
            </Card>

            <SignOut className="lg:hidden" />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

function SignOut({ className }: { className: string }) {
  return (
    <form action={signOut} className={className}>
      <button type="submit" className="font-sans text-sm text-c5 underline transition-colors hover:text-c1">
        Sair da conta
      </button>
    </form>
  )
}
