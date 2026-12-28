// As reações de um post. Sem imports: a tela, o servidor, o banco e os testes usam a mesma lista.
export const REACTIONS = [
  { value: 'forza', label: 'Forza' },
  { value: 'crise', label: 'Crise' },
  { value: 'burrada', label: 'Burrada' },
] as const

export type ReactionKind = (typeof REACTIONS)[number]['value']
export type ReactionCounts = Record<ReactionKind, number>

export const isReaction = (v: unknown): v is ReactionKind => REACTIONS.some((r) => r.value === v)

// O banco só devolve as reações que alguém usou, e o total vem como texto.
export function toCounts(rows: { kind: unknown; count: unknown }[]): ReactionCounts {
  const counts: ReactionCounts = { forza: 0, crise: 0, burrada: 0 }
  for (const { kind, count } of rows) if (isReaction(kind)) counts[kind] = Number(count)
  return counts
}
