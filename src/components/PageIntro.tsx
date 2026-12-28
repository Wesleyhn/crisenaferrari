import Link from 'next/link'

type Props = {
  eyebrow: string
  title: string
  // Para onde o "← Voltar" leva (padrão: home).
  back?: { href: string; label: string }
  // Página com loading.tsx: o molde já fez a entrada suave, e repeti-la faria o título piscar.
  still?: boolean
  children?: React.ReactNode // texto opcional abaixo do título
}

// Topo padrão das páginas internas: voltar, "olho" com a bolinha vermelha e título grande.
export default function PageIntro({ eyebrow, title, back = { href: '/', label: 'Voltar' }, still = false, children }: Props) {
  const enter = (delay = '') => (still ? '' : `fade-in ${delay}`)
  return (
    <div className="mb-10">
      <Link href={back.href} className={`${enter()} font-sans text-sm text-c5 transition-colors hover:text-c1`}>
        ← {back.label}
      </Link>
      <span className={`${enter('stagger-1')} mt-8 flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase`}>
        <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
        {eyebrow}
      </span>
      <h1 className={`${enter('stagger-2')} mt-2 font-display text-7xl font-bold text-balance text-c1 max-md:text-5xl`}>
        {title}
      </h1>
      {children && <div className={`${enter('stagger-3')} mt-4 font-sans text-c5`}>{children}</div>}
    </div>
  )
}
