// A comparação entre duas voltas, em números e em português.

export type Timed = { name: string; lapTime: number; sector1: number; sector2: number; sector3: number }

// 82004 → "1:22.004"
export function formatLap(ms: number) {
  const seconds = ((ms % 60_000) / 1000).toFixed(3).padStart(6, '0')
  return `${Math.floor(ms / 60_000)}:${seconds}`
}

// 57 → "0,057 s"
export const formatGap = (ms: number) => `${(Math.abs(ms) / 1000).toFixed(3).replace('.', ',')} s`

// Para a frase: milésimos soam melhor quando a diferença é pequena.
function gapInWords(ms: number) {
  if (ms === 1) return '1 milésimo'
  if (ms < 100) return `${ms} milésimos`
  const text = (ms / 1000).toFixed(3).replace('.', ',')
  return `${text} ${ms < 2000 ? 'segundo' : 'segundos'}`
}

export type Sector = { number: 1 | 2 | 3; winner: 'a' | 'b' | null; gap: number }

export function sectorsOf(a: Timed, b: Timed): Sector[] {
  return ([1, 2, 3] as const).map((number) => {
    const diff = a[`sector${number}`] - b[`sector${number}`]
    return { number, winner: diff === 0 ? null : diff < 0 ? 'a' : 'b', gap: Math.abs(diff) }
  })
}

export function describeDuel(a: Timed, b: Timed): string {
  const diff = a.lapTime - b.lapTime
  if (diff === 0) return `Empate: ${a.name} e ${b.name} fizeram o mesmo tempo, até no milésimo.`

  const side = diff < 0 ? 'a' : 'b'
  const [winner, loser] = side === 'a' ? [a, b] : [b, a]
  const ahead = `ficou na frente por ${gapInWords(Math.abs(diff))}`
  const sectors = sectorsOf(a, b)
  const won = sectors.filter((s) => s.winner === side)
  const lost = sectors.filter((s) => s.winner && s.winner !== side)

  // Os setores são arredondados cada um por si: num duelo de 1 milésimo, eles podem não apontar o vencedor.
  if (won.length === 0) return `${winner.name} ${ahead}, em um duelo decidido no arredondamento.`
  if (won.length === 3) {
    const best = won.reduce((x, y) => (y.gap > x.gap ? y : x))
    return `${winner.name} foi melhor nos três setores e ${ahead}. A maior diferença veio no setor ${best.number}.`
  }
  if (lost.length === 0) return `${winner.name} ${ahead}. A diferença veio ${inSectors(won)}.`
  if (lost.length === 2) return `${loser.name} foi melhor ${inSectors(lost)}, mas ${winner.name} tirou tudo ${inSectors(won)} e ${ahead}.`
  return `${winner.name} foi melhor ${inSectors(won)} e ${ahead}. ${loser.name} só ganhou ${inSectors(lost)}.`
}

const inSectors = (list: Sector[]) => (list.length === 1 ? `no setor ${list[0].number}` : `nos setores ${list.map((s) => s.number).join(' e ')}`)

// ---------- Endereço: /telemetria/2026-italia/leclerc-x-hamilton (e /corrida no fim, para o ritmo de corrida) ----------

export type View = 'volta' | 'corrida'

export const duelPath = (race: string, a: string, b: string, view: View = 'volta') => `/telemetria/${race}/${a}-x-${b}${view === 'corrida' ? '/corrida' : ''}`

export function parseDuel(slug: string): [string, string] | null {
  const parts = slug.split('-x-')
  return parts.length === 2 && parts[0] && parts[1] && parts[0] !== parts[1] ? [parts[0], parts[1]] : null
}

// Quem abre a página: a dupla da Ferrari. Se um dos dois não marcou tempo, o ferrarista contra o mais rápido dos outros.
export function defaultDuel<T extends { teamName?: string | null }>(laps: T[]): [T, T] | null {
  if (laps.length < 2) return null
  const ferraris = laps.filter((l) => l.teamName === 'Ferrari')
  const others = laps.filter((l) => l.teamName !== 'Ferrari')
  const pair = [...ferraris, ...others].slice(0, 2)
  return [pair[0], pair[1]]
}

// Trocou de GP e um dos dois não correu lá: mantém quem correu, contra o outro da dupla padrão.
export function fallbackDuel<T extends { teamName?: string | null }>(entries: T[], a?: T, b?: T): [T, T] {
  const pair = defaultDuel(entries)!
  const kept = a ?? b
  if (!kept) return pair
  const rival = pair.find((e) => e !== kept)!
  return a ? [kept, rival] : [rival, kept]
}
