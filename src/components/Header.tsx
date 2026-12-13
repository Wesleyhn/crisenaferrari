import Link from 'next/link'
import SiteNav from './SiteNav'

export default function Header() {
  return (
    // relative: o menu do celular abre logo abaixo do cabeçalho.
    // z-40: o cabeçalho inteiro fica acima do conteúdo da página. Os blocos com
    // animação (fade-in) viram "camadas" próprias e, sem isso, cobririam o menu aberto.
    <header className="relative z-40 border-b border-c5">
      <div className="fade-in container m-auto flex items-center justify-between gap-8 px-4 py-6 max-md:py-4">
        <div className="flex flex-col">
          <Link href="/" className="font-display text-4xl font-bold text-c1 uppercase max-md:text-lg">
            Crise na Ferrari
          </Link>
          <p className="font-sans text-xs text-c5 uppercase">Burrinhos de Maranello</p>
        </div>
        <SiteNav />
      </div>
    </header>
  )
}
