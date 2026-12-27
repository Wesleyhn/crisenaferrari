import { DNF } from './score.ts'

// Os palpites mais feitos no GP aberto: só somas, nunca quem palpitou o quê.
// Função pura; a consulta ao banco fica em popular-query.ts.

// Com um ou dois palpites, a "soma" seria o palpite de alguém. Abaixo disto, nada aparece,
// nem no painel: os ADMs também jogam.
export const MIN_PICKS = 3
const TOP = 5

export type Kind = 'podium' | 'pole' | 'ferrariBest' | 'ferrariOther'
export type PopularRow = { kind: Kind; value: number; count: number; wins: number; name: string | null; color: string | null }
export type Choice = { id: number; label: string; color: string | null; count: number; wins: number; percent: number }
export type ChoiceGroup = { kind: Kind; title: string; choices: Choice[]; hidden: number }

const TITLES: Record<Kind, string> = {
  podium: 'No pódio',
  pole: 'Larga em 1º',
  ferrariBest: 'Melhor Ferrari',
  ferrariOther: 'Outra Ferrari',
}

export function summarizePicks(rows: PopularRow[]): { total: number; groups: ChoiceGroup[] | null } {
  // Cada torcedor escolhe exatamente um piloto para a largada: a soma deles é o total de palpites.
  const total = rows.filter((r) => r.kind === 'pole').reduce((sum, r) => sum + r.count, 0)
  if (total < MIN_PICKS) return { total, groups: null }

  const groups = (Object.keys(TITLES) as Kind[]).map((kind) => {
    const isDriver = kind === 'podium' || kind === 'pole'
    // Empate: no pódio, quem tem mais vitórias; depois, ordem alfabética ou de chegada.
    const order = (r: PopularRow) => (r.value === DNF ? Infinity : r.value)
    const sorted = rows
      .filter((r) => r.kind === kind)
      .sort(
        (a, b) =>
          b.count - a.count ||
          b.wins - a.wins ||
          (isDriver ? (a.name ?? '').localeCompare(b.name ?? '', 'pt-BR') : order(a) < order(b) ? -1 : 1),
      )
    return {
      kind,
      title: TITLES[kind],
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
  })
  return { total, groups }
}
