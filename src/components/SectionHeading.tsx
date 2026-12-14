import Link from 'next/link'

type Props = { id: string; eyebrow: string; title: string; href?: string; linkLabel?: string }

// Título padrão das seções: bolinha vermelha + chamada pequena, título grande e um link "Ver…" à direita.
export default function SectionHeading({ id, eyebrow, title, href, linkLabel = 'Ver todos →' }: Props) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 max-sm:flex-col max-sm:items-start max-sm:gap-2">
      <div>
        <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
          <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
          {eyebrow}
        </span>
        <h2 id={id} className="mt-2 font-display text-5xl font-bold text-c1 max-md:text-4xl">
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className="shrink-0 font-sans text-sm text-c5 transition-colors hover:text-c1">
          {linkLabel}
        </Link>
      )}
    </div>
  )
}
