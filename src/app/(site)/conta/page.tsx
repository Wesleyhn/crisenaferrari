import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import { ensureFan, getAuthUser, isStaff } from '@/lib/fans'
import { DEFAULT_AVATAR, DRIVER_AVATAR, WEC_CAR_NUMBERS, avatarOptions, helmetOf, isDriverHelmet } from '@/lib/avatars'
import { canUseAvatar } from '@/lib/collection'
import { getCollection, getDriverLock } from '@/lib/collection-db'
import { getAllDrivers } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'
import { getWecCars, getWecSeason } from '@/lib/wec/queries'
import { DeleteAccountForm, ProfileForm } from './AccountForms'
import { signOut } from './actions'
import GroupAccess from './GroupAccess'
import PrimaOra from './PrimaOra'
import PublicProfile from './PublicProfile'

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
  const [collection, lock] = await Promise.all([getCollection(p, fan), getDriverLock(p, fan, main)])
  const drivers = (await getAllDrivers()).map((d) => ({ id: d.id, label: `${d.firstName} ${d.lastName}`, helmet: helmetOf(d.slug) ?? null }))
  const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : typeof v === 'number' ? v : null)

  // Carros do WEC: com o cadastro da temporada, mostra a equipe; sem cadastro, só o número.
  const wecCars = await getWecCars(await getWecSeason())
  const cars = WEC_CAR_NUMBERS.map((number) => ({
    number,
    label: wecCars.find((c) => String(c.number) === number)?.team ?? 'Ferrari',
  }))

  return (
    <>
      <Header />
      <main className="container m-auto max-w-lg px-4 py-12">
        <PageIntro eyebrow="Conta de torcedor" title={`Forza, ${fan.displayName.split(' ')[0]}!`}>
          Entrou como <span className="text-c1">{user.email ?? 'torcedor'}</span>. Só você vê o seu e-mail e o seu nome.
        </PageIntro>

        {fan.blocked && (
          <p role="alert" className="mb-6 rounded-xl border border-P4/50 bg-P4/10 px-4 py-3 font-sans text-sm text-c1">
            Sua conta foi bloqueada pelos ADMs.
          </p>
        )}

        {staff && (
          <Link
            href="/admin"
            prefetch={false}
            className="fade-in stagger-3 group mb-6 flex items-center justify-between gap-4 rounded-2xl bg-P1 p-6 transition-colors hover:bg-P2"
          >
            <span>
              <span className="block font-sans text-xs tracking-widest text-c1/80 uppercase">Você é da equipe do site</span>
              <span className="mt-1 block font-display text-2xl font-bold text-c1 uppercase">Abrir o painel administrativo</span>
              <span className="mt-1 block font-sans text-sm text-c1/80">Posts, torcedores e dados da F1 e do WEC.</span>
            </span>
            <span aria-hidden="true" className="font-sans text-2xl text-c1 transition-transform group-hover:translate-x-1">→</span>
          </Link>
        )}

        <section className="fade-in stagger-3 rounded-2xl border border-b4 bg-b1 p-6">
          <h2 className="mb-5 font-display text-2xl font-bold text-c1 uppercase">Perfil</h2>
          <ProfileForm
            values={{
              nickname: fan.handle ?? '',
              displayName: fan.displayName,
              favoriteDriver: idOf(fan.favoriteDriver),
              otherDrivers: (fan.otherDrivers ?? []).map(idOf).filter((id): id is number => id !== null),
              wecCar: fan.wecCar ?? null,
              avatar: isDriverHelmet(fan.avatar) ? DRIVER_AVATAR : (fan.avatar ?? DEFAULT_AVATAR),
              fanSince: fan.fanSince ?? null,
              newsletter: Boolean(fan.newsletter),
              newsletterTopic: fan.newsletterTopic ?? 'all',
            }}
            drivers={drivers}
            cars={cars}
            // Os livres e o Oro; as edições especiais vão na coleção, inclusive as que faltam ganhar,
            // e o do piloto tem um cartão só dele no formulário.
            avatars={avatarOptions.filter((a) => canUseAvatar(a.value, { founderNumber: fan.founderNumber, won: [] }))}
            collection={collection.items}
            lock={lock}
          />
        </section>

        {!fan.blocked && (
          <section id="grupo" className="mt-6 scroll-mt-24 rounded-2xl border border-b4 bg-b1 p-6">
            <h2 className="mb-2 font-display text-2xl font-bold text-c1 uppercase">Grupo do WhatsApp</h2>
            <GroupAccess />
          </section>
        )}

        {fan.founderNumber && !fan.blocked && (
          <section id="prima-ora" className="mt-6 scroll-mt-24 rounded-2xl border border-P5/40 bg-b1 p-6">
            <h2 className="mb-3 font-display text-2xl font-bold text-c1 uppercase">Prima Ora</h2>
            <PrimaOra number={fan.founderNumber} nickname={fan.handle ?? null} listed={Boolean(fan.founderPublicAt)} />
          </section>
        )}

        {!fan.blocked && (
          <section className="mt-6 rounded-2xl border border-b4 bg-b1 p-6">
            <h2 className="mb-2 font-display text-2xl font-bold text-c1 uppercase">Perfil para compartilhar</h2>
            <PublicProfile nickname={fan.handle ?? null} active={Boolean(fan.publicProfileAt)} />
          </section>
        )}

        <Link
          href="/conta/senha"
          className="mt-6 flex items-center justify-between rounded-2xl border border-b4 bg-b1 px-6 py-4 font-sans text-sm text-c1 transition-colors hover:border-c5"
        >
          <span>
            <span className="block font-medium">Senha</span>
            <span className="block text-c5">Crie ou troque a senha para entrar sem esperar e-mail.</span>
          </span>
          <span aria-hidden="true">→</span>
        </Link>

        <form action={signOut} className="mt-6">
          <button type="submit" className="font-sans text-sm text-c5 underline transition-colors hover:text-c1">
            Sair da conta
          </button>
        </form>

        <details className="mt-12 rounded-2xl border border-b4 p-6 font-sans">
          <summary className="cursor-pointer text-sm text-c5">Apagar minha conta</summary>
          <div className="mt-4">
            <DeleteAccountForm />
          </div>
        </details>
      </main>
      <Footer />
    </>
  )
}
