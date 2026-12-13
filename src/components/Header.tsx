import Link from 'next/link'

const nav = [
  { href: '/calendario', label: 'Calendário' },
  { href: '/classificacao', label: 'Classificação' },
  { href: '/pilotos', label: 'Pilotos' },
  { href: '/blog', label: 'Blog' },
]

export default function Header() {
  return (
    <header className="border-b border-c5">
      <div className="fade-in container m-auto flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-6 max-md:py-4">
        <div className="flex flex-col">
          <Link href="/" className="font-display text-4xl font-bold text-c1 uppercase max-md:text-lg">
            Crise na Ferrari
          </Link>
          <p className="font-sans text-xs text-c5 uppercase">Burrinhos de Maranello</p>
        </div>
        <nav aria-label="Principal" className="max-md:w-full max-md:overflow-x-auto">
          <ul className="flex gap-6 font-sans text-sm text-c5 max-md:gap-5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="whitespace-nowrap transition-colors hover:text-c1">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
