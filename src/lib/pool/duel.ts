// Duelo de torcidas. Só contas (nada de banco): testado em duel.test.ts.
// A torcida de cada um é a equipe principal dele: a escolhida em Minha conta ou, sem escolha, a do piloto.
//
// Vale a MÉDIA de pontos por palpite, não a soma: senão a maior torcida ganharia sempre.
// E são precisos 3 torcedores: com um só, um palpite de sorte já lideraria.
export const MIN_PLAYERS = 3

type Team = { id: number; name: string; color: string; fans: number }
// points = null: o GP ainda não tem resultado.
type Vote = { fan: number; team: number; points: number | null }

export type DuelRow = Team & {
  players: number // quantos da torcida já palpitaram na temporada
  average: number | null // só para quem está na disputa
  position: number | null
  missing: number // quantos faltam para entrar na disputa
}
export type Duel = { started: boolean; rows: DuelRow[] }

export function duel(teams: Team[], votes: Vote[]): Duel {
  const started = votes.some((v) => v.points !== null)
  const rows = teams.map((team) => {
    const own = votes.filter((v) => v.team === team.id)
    const scored = own.filter((v) => v.points !== null)
    const count = (list: Vote[]) => new Set(list.map((v) => v.fan)).size
    // Depois do primeiro resultado, só conta para o mínimo quem já tem palpite pontuado.
    const missing = Math.max(0, MIN_PLAYERS - count(started ? scored : own))
    const average = started && missing === 0 ? scored.reduce((sum, v) => sum + v.points!, 0) / scored.length : null
    return { ...team, players: count(own), average, missing }
  })
  // Na frente, quem está na disputa, pela média; depois, quem tem mais gente jogando.
  rows.sort((a, b) => (b.average ?? -1) - (a.average ?? -1) || b.players - a.players || b.fans - a.fans || a.name.localeCompare(b.name, 'pt-BR'))
  return {
    started,
    // Mesma média, mesma posição.
    rows: rows.map((r) => ({ ...r, position: r.average === null ? null : rows.findIndex((o) => o.average === r.average) + 1 })),
  }
}
