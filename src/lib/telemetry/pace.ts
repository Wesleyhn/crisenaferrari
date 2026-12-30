// O ritmo de corrida: todas as voltas de dois pilotos, em números e em português.

export type Tyre = 'S' | 'M' | 'H' | 'I' | 'W'

export type PaceLap = {
  n: number // número da volta
  t: number | null // tempo, em milésimos
  end: number | null // quando a volta acabou, em milésimos desde a largada do primeiro carro
  tyre: Tyre | null
  age: number | null // voltas que o pneu já tinha rodado ao começar esta
  in?: 1 // entrou nos boxes no fim desta volta
  out?: 1 // saiu dos boxes nesta volta
  slow?: 1 // safety car, safety car virtual ou bandeira vermelha em algum momento da volta
}

export const TYRES: Record<Tyre, { name: string; color: string }> = {
  S: { name: 'Macio', color: '#ef4444' },
  M: { name: 'Médio', color: '#facc15' },
  H: { name: 'Duro', color: '#e5e5e5' },
  I: { name: 'Intermediário', color: '#22c55e' },
  W: { name: 'Chuva', color: '#3b82f6' },
}

// ---------- Montagem, com os dados da fonte ----------

type RawLap = { lap_number: number; date_start: string | null; lap_duration: number | null; is_pit_out_lap: boolean }
type RawStint = { lap_start: number; lap_end: number; compound: string | null; tyre_age_at_start: number | null }
type RawMessage = { date: string; category: string; flag: string | null; message: string }
export type Period = { from: number; to: number }

const LETTER: Record<string, Tyre> = { SOFT: 'S', MEDIUM: 'M', HARD: 'H', INTERMEDIATE: 'I', WET: 'W' }

// Quando a corrida esteve neutralizada. Um período sem fim anunciado vai até o próximo recomeço, ou até o fim.
export function neutralPeriods(messages: RawMessage[]): Period[] {
  const periods: Period[] = []
  let from: number | null = null
  for (const m of [...messages].sort((a, b) => a.date.localeCompare(b.date))) {
    const at = new Date(m.date).getTime()
    // A bandeira vermelha às vezes vem só no texto, com o campo `flag` vazio. O ^ é preciso: "CHEQUERED FLAG" contém "RED FLAG".
    const starts = m.flag === 'RED' || /(SAFETY CAR|VSC) DEPLOYED|^RED FLAG/.test(m.message)
    const ends = m.flag === 'GREEN' || m.flag === 'CHEQUERED' || /VSC ENDING|SAFETY CAR ENDING|SAFETY CAR IN THIS LAP|STANDING START|ROLLING START/.test(m.message)
    if (starts) from ??= at
    else if (ends && from !== null) {
      periods.push({ from, to: at })
      from = null
    }
  }
  if (from !== null) periods.push({ from, to: Infinity })
  return periods
}

export function buildPace(laps: RawLap[], stints: RawStint[], neutral: Period[], start: number): PaceLap[] {
  const sorted = [...laps].sort((a, b) => a.lap_number - b.lap_number)
  const outs = sorted.filter((l) => l.is_pit_out_lap && l.lap_number > 1).map((l) => l.lap_number)
  // A troca de pneu acontece na volta em que o carro sai dos boxes. A fonte às vezes erra o começo do trecho
  // por uma ou duas voltas: quando há uma saída dos boxes por perto, vale ela.
  const tyres = [...stints]
    .sort((a, b) => a.lap_start - b.lap_start)
    .map((s) => {
      const near = outs.filter((n) => Math.abs(n - s.lap_start) <= 2).sort((a, b) => Math.abs(a - s.lap_start) - Math.abs(b - s.lap_start))[0]
      return { ...s, first: s.lap_start <= 1 ? 1 : (near ?? s.lap_start) }
    })

  return sorted.map((lap, i) => {
    const n = lap.lap_number
    const begin = lap.date_start ? new Date(lap.date_start).getTime() : null
    const following = sorted[i + 1]?.lap_number === n + 1 ? sorted[i + 1].date_start : null
    const t = lap.lap_duration ? Math.round(lap.lap_duration * 1000) : null
    const end = begin !== null && t !== null ? begin + t : following ? new Date(following).getTime() : null
    const stint = tyres.filter((s) => s.first <= n).at(-1)
    const row: PaceLap = {
      n,
      t,
      end: end === null ? null : end - start,
      tyre: LETTER[stint?.compound ?? ''] ?? null,
      age: stint && stint.tyre_age_at_start !== null ? stint.tyre_age_at_start + n - stint.first : null,
    }
    if (outs.includes(n + 1)) row.in = 1
    if (outs.includes(n)) row.out = 1
    if (begin !== null && neutral.some((p) => p.from < (end ?? begin) && p.to > begin)) row.slow = 1
    return row
  })
}

// ---------- Contas ----------

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const half = sorted.length >> 1
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2
}

// Volta "limpa": a que mostra o ritmo de verdade. Fica de fora a largada, a entrada e a saída dos boxes, o safety car
// e a volta com algum problema: 7% mais lenta que as vizinhas. Com as vizinhas, e não com a corrida toda, porque
// quando chove o ritmo inteiro muda.
export function cleanLaps(laps: PaceLap[]): PaceLap[] {
  const fair = laps.filter((l) => l.t !== null && l.n > 1 && !l.in && !l.out && !l.slow)
  return fair.filter((l) => l.t! <= median(fair.filter((o) => Math.abs(o.n - l.n) <= 4).map((o) => o.t!))! * 1.07)
}

// A diferença de ritmo sai volta contra volta: só as que foram limpas para os dois. Na mesma volta, os dois carros
// levam quase o mesmo combustível e a pista é a mesma. Negativo: `a` é mais rápido.
const MIN_PAIRS = 5
export function comparePace(a: PaceLap[], b: PaceLap[]): { diff: number; laps: number } | null {
  const other = new Map(cleanLaps(b).map((l) => [l.n, l.t!]))
  const diffs = cleanLaps(a).flatMap((l) => (other.has(l.n) ? [l.t! - other.get(l.n)!] : []))
  return diffs.length < MIN_PAIRS ? null : { diff: Math.round(median(diffs)!), laps: diffs.length }
}

// A distância entre os dois na linha de chegada, volta a volta. Positivo: `a` está na frente.
export function gaps(a: PaceLap[], b: PaceLap[]): { n: number; gap: number }[] {
  const other = new Map(b.map((l) => [l.n, l.end]))
  return a.flatMap((l) => {
    const end = other.get(l.n)
    return l.end === null || end === null || end === undefined ? [] : [{ n: l.n, gap: end - l.end }]
  })
}

// Quem cruzou a linha de chegada primeiro, quando os dois completaram a última volta. Uma punição de tempo pode
// inverter essa ordem no resultado oficial. Abaixo de 1 segundo a medição não é precisa o bastante para afirmar.
export function crossedFirst(a: PaceLap[], b: PaceLap[]): 'a' | 'b' | null {
  if (!a.length || a.at(-1)!.n !== b.at(-1)?.n) return null
  const last = gaps(a, b).at(-1)
  if (!last || last.n !== a.at(-1)!.n || Math.abs(last.gap) < 1000) return null
  return last.gap > 0 ? 'a' : 'b'
}

export type Stint = { tyre: Tyre | null; from: number; to: number; age: number | null; pace: number | null }

// Os trechos entre uma parada e outra.
export function stintsOf(laps: PaceLap[]): Stint[] {
  const clean = new Set(cleanLaps(laps).map((l) => l.n))
  const groups: PaceLap[][] = []
  for (const lap of laps) {
    const current = groups.at(-1)
    if (!current || lap.out || current.at(-1)!.tyre !== lap.tyre) groups.push([lap])
    else current.push(lap)
  }
  return groups.map((g) => {
    const times = g.filter((l) => clean.has(l.n)).map((l) => l.t!)
    return { tyre: g[0].tyre, from: g[0].n, to: g.at(-1)!.n, age: g[0].age, pace: times.length < 3 ? null : Math.round(median(times)!) }
  })
}

// ---------- A frase ----------

export type Racer = { name: string; laps: PaceLap[]; position?: number | null; status?: string | null }

// 182 → "0,18 segundo". Duas casas bastam: é uma mediana de várias voltas, não um cronômetro.
export const paceInWords = (ms: number) => `${(Math.abs(ms) / 1000).toFixed(2).replace('.', ',')} ${Math.abs(ms) < 2000 ? 'segundo' : 'segundos'}`

const EVEN = 50 // abaixo disso, em milésimos por volta, o ritmo é o mesmo na prática

export function describePace(a: Racer, b: Racer): string {
  const pace = comparePace(a.laps, b.laps)
  const outcome = describeFinish(a, b)
  if (!pace) return `${a.name} e ${b.name} tiveram poucas voltas em condições iguais para comparar o ritmo. ${outcome.text}`.trim()
  if (Math.abs(pace.diff) < EVEN) return `${a.name} e ${b.name} tiveram praticamente o mesmo ritmo. ${outcome.text}`.trim()

  const faster = pace.diff < 0 ? a : b
  const first = `${faster.name} teve o melhor ritmo: ${paceInWords(pace.diff)} mais rápido por volta`
  if (!outcome.ahead) return `${first}. ${outcome.text}`.trim()
  if (outcome.ahead === faster) return `${first}, e ${outcome.verb}, em ${faster.position}º.`
  return `${first}. Mesmo assim, ${outcome.ahead.name} ${outcome.verb}, em ${outcome.ahead.position}º.`
}

const OUT: Record<string, string> = { dnf: 'abandonou', dsq: 'foi desclassificado' }

// Os dois terminaram, mas a ordem do resultado não é a da linha de chegada.
export function orderChanged(a: Racer, b: Racer): boolean {
  if (a.status || b.status || !a.position || !b.position) return false
  const first = crossedFirst(a.laps, b.laps)
  return first !== null && first !== (a.position < b.position ? 'a' : 'b')
}

function describeFinish(a: Racer, b: Racer): { ahead: Racer | null; verb: string; text: string } {
  const verb = orderChanged(a, b) ? 'ficou na frente no resultado oficial' : 'chegou na frente'
  const stopped = [a, b].filter((r) => r.status && OUT[r.status])
  if (stopped.length) {
    const text = stopped.map((r) => `${r.name} ${OUT[r.status!]}${r.status === 'dnf' && r.laps.length ? ` na volta ${r.laps.at(-1)!.n}` : ''}`).join(', e ')
    return { ahead: null, verb, text: `${text}.` }
  }
  if (!a.position || !b.position) return { ahead: null, verb, text: '' }
  const ahead = a.position < b.position ? a : b
  return { ahead, verb, text: `${ahead.name} ${verb}, em ${ahead.position}º.` }
}
