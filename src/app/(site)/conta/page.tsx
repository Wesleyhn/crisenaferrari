import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { asDriver, getCurrentSeason, getDriverStandings } from '@/lib/f1/queries'
import { DeleteAccountForm, ProfileForm } from './AccountForms'
import { signOut } from './actions'

export const metadata: Metadata = {
  title: 'Minha conta',
  robots: { index: false },
}

// Página privada: lê os cookies da sessão, então é gerada a cada visita (dinâmica).
export default async function AccountPage() {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta')

  const fan = await ensureFan(user)
  const season = await getCurrentSeason()
  const standings = season ? await getDriverStandings(season) : []
  const drivers = standings.map((s) => ({ id: s.driver.id, label: `${s.driver.firstName} ${s.driver.lastName}` }))
  const favorite = asDriver(fan.favoriteDriver)

  return (
    <>
      <Header />
      <main className="container m-auto max-w-lg px-4 py-12">
        <PageIntro eyebrow="Conta de torcedor" title={`Forza, ${fan.displayName}!`}>
          Entrou como <span className="text-c1">{user.email ?? 'torcedor'}</span>. Só você vê o seu e-mail.
        </PageIntro>

        {fan.blocked && (
          <p role="alert" className="mb-6 rounded-xl border border-P4/50 bg-P4/10 px-4 py-3 font-sans text-sm text-c1">
            Sua conta foi bloqueada pelos ADMs.
          </p>
        )}

        <section className="fade-in stagger-3 rounded-2xl border border-b4 bg-b1 p-6">
          <h2 className="mb-5 font-display text-2xl font-bold text-c1 uppercase">Perfil</h2>
          <ProfileForm
            displayName={fan.displayName}
            favoriteDriver={favorite?.id ?? null}
            newsletter={Boolean(fan.newsletter)}
            drivers={drivers}
          />
        </section>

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
