import { xUrl } from '@/lib/x-handle'
import type { Driver } from '@/payload-types'

// Páginas do X que indicamos para acompanhar o piloto (cadastradas no painel, em Pilotos).
// Só links: embutir os posts deixaria a página pesada e o X rastrearia o visitante.
export default function XPages({ pages, driverName }: { pages: Driver['xPages']; driverName: string }) {
  if (!pages?.length) return null
  return (
    <section aria-labelledby="no-x" className="fade-in stagger-5 mt-12">
      <h2 id="no-x" className="mb-4 font-display text-3xl font-semibold text-c1">
        Para acompanhar no X
      </h2>
      <ul className="grid gap-3 font-sans md:grid-cols-3">
        {pages.map((page) => (
          <li key={page.id ?? page.handle}>
            <a
              href={xUrl(page.handle)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col rounded-xl border border-b3 bg-b2 p-5 transition-colors hover:border-c5"
            >
              <span className="flex items-start justify-between gap-3 text-c1 [word-break:break-word]">
                {page.name}
                <span aria-hidden="true">↗</span>
              </span>
              <span className="text-sm text-c5">@{page.handle}</span>
              {page.note && <span className="mt-2 text-sm text-c5">{page.note}</span>}
              <span className="sr-only"> (abre o X em outra aba)</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 font-sans text-xs text-c5">
        Páginas de fãs e de notícias que indicamos. Não têm vínculo com {driverName} nem com este site.
      </p>
    </section>
  )
}
