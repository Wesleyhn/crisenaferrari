import { primaOraLabel } from '@/lib/prima-ora'

// O selo dos 100 primeiros. `short` mostra só o número (ao lado do nickname, em listas);
// quem usa leitor de tela ouve o nome completo nos dois casos.
export default function PrimaOraBadge({ number, short = false }: { number?: number | null; short?: boolean }) {
  if (!number) return null
  const label = primaOraLabel(number)
  return (
    <span
      title={label}
      className="inline-flex items-center gap-1 rounded-full border border-P5/50 bg-P5/10 px-2 py-0.5 align-middle font-sans text-[11px] leading-none font-medium whitespace-nowrap text-P5"
    >
      <span aria-hidden="true">★ {short ? `nº ${number}` : label}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
