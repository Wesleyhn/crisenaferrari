import { DNF } from './score.ts'

// Os palpites mais feitos no GP aberto: só somas, nunca quem palpitou o quê.
// Função pura; a consulta ao banco fica em popular-query.ts.

// Com um ou dois palpites, a "soma" seria o palpite de alguém. Abaixo disto, nada aparece,
// nem no painel: os ADMs também jogam.
export const MIN_PICKS = 3
const TOP = 5

export type Kind = 'podium' | 'pole' | 'ferrari'
// value: o piloto escolhido; em "ferrari", a posição, e name diz de qual piloto.
export type PopularRow = { kind: Kind; value: number; count: number; wins: number; name: string | null; color: string | null }
export type Choice = { id: number; label: string; color: string | null; count: number; wins: number; percent: number }
export type ChoiceGroup = { kind: Kind; title: string; total: number; choices: Choice[]; hidden: number }

export function summarizePicks(rows: PopularRow[]): { total: number; groups: ChoiceGroup[] | null } {
  // Cada torcedor escolhe exatamente um piloto para a largada: a soma deles é o total de palpites.
  const total = rows.filter((r) => r.kind === 'pole').reduce((sum, r) => sum + r.count, 0)
  if (total < MIN_PICKS) return { total, groups: null }

  const group = (kind: Kind, title: string, list: PopularRow[], total: number): ChoiceGroup => {
    const isDriver = kind !== 'ferrari'
    // Empate: no pódio, quem tem mais vitórias; depois, ordem alfabética ou de chegada.
    const order = (r: PopularRow) => (r.value === DNF ? Infinity : r.value)
    const sorted = [...list].sort(
      (a, b) =>
        b.count - a.count ||
        b.wins - a.wins ||
        (isDriver ? (a.name ?? '').localeCompare(b.name ?? '', 'pt-BR') : order(a) < order(b) ? -1 : 1),
    )
    return {
      kind,
      title,
      total,
      choices: sorted.slice(0, TOP).map((r) => ({
        id: r.value,
        label: isDriver ? (r.name ?? '–') : r.value === DNF ? 'Não termina' : `${r.value}º lugar`,
        color: r.color,
        count: r.count,
        wins: r.wins,
        percent: Math.round((r.count / total) * 100),
      })),
      hidden: Math.max(0, sorted.length - TOP),
    }
  }
  const of = (kind: Kind) => rows.filter((r) => r.kind === kind)

  // Um grupo por piloto da Ferrari. Palpites antigos não dizem o nome e ficam fora desta soma,
  // por isso ela tem o seu próprio total (e a mesma proteção de MIN_PICKS).
  const names = [...new Set(of('ferrari').map((r) => r.name ?? '–'))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const ferraris = names.flatMap((name) => {
    const list = of('ferrari').filter((r) => (r.name ?? '–') === name)
    const named = list.reduce((sum, r) => sum + r.count, 0)
    return named < MIN_PICKS ? [] : [group('ferrari', `Onde chega ${name}`, list, named)]
  })
  return { total, groups: [group('podium', 'No pódio', of('podium'), total), group('pole', 'Larga em 1º', of('pole'), total), ...ferraris] }
}
