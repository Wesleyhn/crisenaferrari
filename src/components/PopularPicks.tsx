import { MIN_PICKS, type ChoiceGroup } from '@/lib/pool/popular'
import type { PopularPicks as Data } from '@/lib/pool/popular-query'

// Seção "Os palpites mais feitos" da página do bolão.
export default function PopularPicks({ data }: { data: Data }) {
  const { total, groups } = data
  return (
    <section aria-labelledby="mais-feitos" className="rounded-2xl border border-b4 bg-b2 p-6 max-md:p-4">
      <h2 id="mais-feitos" className="font-display text-3xl font-semibold text-c1">
        Os palpites mais feitos
      </h2>
      <p className="mt-1 font-sans text-sm text-c5">
        {groups
          ? `${total} palpites até agora. Só a soma aparece: quem palpitou o quê, só depois do prazo.`
          : `O gráfico aparece a partir de ${MIN_PICKS} palpites, para não entregar o de ninguém. ${
              total === 0 ? 'Ainda não há nenhum: faça o seu.' : `Até agora: ${total}.`
            }`}
      </p>

      {groups && <PicksChart groups={groups} className="mt-6 md:grid-cols-2" />}
    </section>
  )
}

// O gráfico em si, usado aqui e no cartão do bolão da home. A barra é a parte dos torcedores que
// fez aquela escolha (cheia = todos). Só somas: ninguém aparece aqui.
// className diz quantas colunas cabem em cada lugar.
export function PicksChart({ groups, className = '' }: { groups: ChoiceGroup[]; className?: string }) {
  const everyone = Math.max(...groups.map((g) => g.total))
  return (
    <div className={`grid gap-x-10 gap-y-8 font-sans text-sm ${className}`}>
      {groups.map((g) => (
        <div key={g.title}>
          <h3 className="font-medium text-c1">{g.title}</h3>
          {g.kind === 'podium' && (
            <p className="mt-1 flex gap-4 text-xs text-c5">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm bg-P4" aria-hidden="true" /> Vence
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm bg-c5/60" aria-hidden="true" /> 2º ou 3º
              </span>
            </p>
          )}
          {g.total < everyone && <p className="mt-1 text-xs text-c5">Entre os {g.total} palpites que já dizem o nome.</p>}
          <ol className="mt-2">
            {g.choices.map((c) => {
              const wins = g.kind === 'podium' ? c.wins : c.count
              const detail = `${c.count} de ${g.total}${g.kind === 'podium' ? `, ${c.wins} como vencedor` : ''}`
              return (
                <li key={c.id} title={`${c.label}: ${detail}`} className="py-1.5">
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-c1">
                      {c.color && <span className="h-4 w-1 shrink-0 rounded-full" style={{ backgroundColor: c.color }} aria-hidden="true" />}
                      {c.label}
                    </span>
                    <span className="font-mono text-c1">
                      {c.percent}%<span className="sr-only"> ({detail})</span>
                    </span>
                  </span>
                  <span className="mt-1.5 flex h-2 gap-0.5 overflow-hidden rounded-sm bg-b3" aria-hidden="true">
                    {wins > 0 && <span className="bg-P4" style={{ width: `${(wins / g.total) * 100}%` }} />}
                    {c.count > wins && <span className="bg-c5/60" style={{ width: `${((c.count - wins) / g.total) * 100}%` }} />}
                  </span>
                </li>
              )
            })}
          </ol>
          {g.hidden > 0 && <p className="mt-1 text-xs text-c5">e mais {g.hidden} fora do top 5</p>}
        </div>
      ))}
    </div>
  )
}
