import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import { verifyUnsubscribeToken } from '@/lib/newsletter/token'
import { unsubscribe } from '@/lib/newsletter/unsubscribe'

export const metadata: Metadata = { title: 'Sair da newsletter', robots: { index: false } }

type Props = { searchParams: Promise<{ f?: string; t?: string; feito?: string }> }

// Link "Sair da newsletter" do rodapé do e-mail.
// Abrir a página NÃO descadastra: é preciso clicar no botão. Assim, filtros de
// segurança que "visitam" os links do e-mail não tiram ninguém da lista sem querer.
export default async function UnsubscribePage({ searchParams }: Props) {
  const { f, t, feito } = await searchParams
  const valid = verifyUnsubscribeToken(Number(f), t ?? '')

  async function confirm() {
    'use server'
    // f e t vêm da URL, mas unsubscribe() confere a assinatura de novo aqui no servidor.
    await unsubscribe(f, t)
    redirect('/newsletter/sair?feito=1')
  }

  return (
    <>
      <Header />
      <main className="container m-auto max-w-lg px-4 py-12">
        {feito ? (
          <PageIntro eyebrow="Newsletter" title="Pronto.">
            Você não vai mais receber os posts por e-mail. Mudou de ideia? Ative de novo em{' '}
            <Link href="/conta" className="text-c1 underline">
              Minha conta
            </Link>
            .
          </PageIntro>
        ) : valid ? (
          <>
            <PageIntro eyebrow="Newsletter" title="Sair da newsletter?">
              Você deixa de receber os posts novos por e-mail. Sua conta continua existindo.
            </PageIntro>
            <form action={confirm} className="fade-in stagger-3">
              <button type="submit" className="h-12 w-full rounded-xl bg-P4 font-sans font-medium text-c1">
                Sim, quero sair
              </button>
            </form>
          </>
        ) : (
          <PageIntro eyebrow="Newsletter" title="Link inválido.">
            Esse link está incompleto. Para sair da newsletter, desmarque a opção em{' '}
            <Link href="/conta" className="text-c1 underline">
              Minha conta
            </Link>
            .
          </PageIntro>
        )}
      </main>
      <Footer />
    </>
  )
}
