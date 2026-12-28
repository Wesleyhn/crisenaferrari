import Link from 'next/link'
import SiteNav from './SiteNav'

// still: sem a entrada suave. Para páginas com loading.tsx: o molde já trouxe o cabeçalho, e repetir faria ele piscar.
export default function Header({ still = false }: { still?: boolean }) {
  return (
    // O menu do celular abre em tela cheia (ver SiteNav), fora do cabeçalho.
    <header className="border-b border-c5">
      <div className={`${still ? '' : 'fade-in'} container m-auto flex items-center justify-between gap-8 px-4 py-6 max-md:py-4`}>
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
