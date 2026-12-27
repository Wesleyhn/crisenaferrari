// Bloco de Minha conta. O id é o destino do menu lateral (SectionNav) e dos links de outras páginas.
export default function Card({
  id,
  title,
  hint,
  className = 'border-b4',
  children,
}: {
  id: string
  title: string
  hint?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={`scroll-mt-20 rounded-2xl border bg-b1 p-6 lg:scroll-mt-6 lg:p-8 ${className}`}>
      <h2 id={`${id}-titulo`} className="font-display text-2xl font-bold text-c1 uppercase">
        {title}
      </h2>
      {hint && <p className="mt-1 font-sans text-sm text-c5">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}
