import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import { getAuthUser } from '@/lib/fans'
import PasswordForm from './PasswordForm'

export const metadata: Metadata = {
  title: 'Senha',
  robots: { index: false },
}

// Criar ou trocar a senha. Chega aqui pelo link de "Esqueci a senha" (que já deixa a pessoa
// logada) ou pela página Minha conta.
export default async function PasswordPage() {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta/senha')

  return (
    <>
      <Header />
      <main className="container m-auto max-w-lg px-4 py-12">
        <PageIntro eyebrow="Minha conta" title="Senha." back={{ href: '/conta', label: 'Minha conta' }}>
          Crie ou troque a senha de <span className="text-c1">{user.email}</span>. Depois é só entrar com e-mail e senha,
          sem esperar e-mail.
        </PageIntro>
        <div className="fade-in stagger-3">
          <PasswordForm />
        </div>
      </main>
      <Footer />
    </>
  )
}
