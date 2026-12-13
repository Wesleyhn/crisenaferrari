import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'

// Conteúdo da página 404, usado em dois lugares:
// - src/app/(site)/not-found.tsx: quando uma página do site chama notFound() (ex.: post inexistente)
// - src/app/global-not-found.tsx: quando o endereço não existe em lugar nenhum
export default function NotFoundContent() {
  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex flex-1 flex-col items-start justify-center gap-4 px-4 py-12">
        <span className="fade-in font-mono text-xs text-c5">Erro 404</span>
        <h1 className="fade-in stagger-1 font-display text-7xl font-bold text-c1 max-md:text-5xl">
          Box, box, box.
        </h1>
        <p className="fade-in stagger-2 font-sans text-base text-c5">
          Essa página saiu da pista. Volte para o início e tente outra estratégia.
        </p>
        <Link
          href="/"
          className="fade-in stagger-3 mt-4 rounded-xl bg-P1 px-6 py-3 font-display text-xl font-semibold text-c1 transition-colors hover:bg-P2"
        >
          Voltar ao início
        </Link>
      </main>
      <Footer />
    </div>
  )
}
