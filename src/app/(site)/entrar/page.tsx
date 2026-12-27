import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import { MAX_DRIVERS } from '@/lib/fan-limits'
import { getAuthUser, safeNext } from '@/lib/fans'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Entrar',
  description: 'Crie sua conta de torcedor no Crise na Ferrari com o Google ou com um link no e-mail.',
  robots: { index: false }, // página de login não precisa aparecer no Google
}

const errors: Record<string, string> = {
  link: 'Esse link expirou ou já foi usado. Peça um novo abaixo.',
}

type Props = { searchParams: Promise<{ next?: string; erro?: string; modo?: string }> }

export default async function LoginPage({ searchParams }: Props) {
  const { next: rawNext, erro, modo } = await searchParams
  const creating = modo === 'criar'
  // Sem ?next na URL, quem decide o destino é o /auth/callback (perfil completo → home).
  const next = rawNext ? safeNext(rawNext) : ''

  // Já está logado? Vai direto.
  if (await getAuthUser()) redirect(next || '/')

  return (
    <>
      <Header />
      <main className="container m-auto max-w-lg px-4 py-12">
        <PageIntro eyebrow="Conta de torcedor" title={creating ? 'Criar conta.' : 'Entrar.'}>
          Grátis. Acompanhe até {MAX_DRIVERS} pilotos e o seu carro no WEC direto na home, jogue o bolão, comente no blog e entre no grupo do WhatsApp.
        </PageIntro>
        {erro && errors[erro] && (
          <p role="alert" className="mb-6 rounded-xl border border-P4/50 bg-P4/10 px-4 py-3 font-sans text-sm text-c1">
            {errors[erro]}
          </p>
        )}
        <div className="fade-in stagger-3">
          <LoginForm next={next} initialMode={creating ? 'criar' : 'entrar'} />
        </div>
      </main>
      <Footer />
    </>
  )
}
