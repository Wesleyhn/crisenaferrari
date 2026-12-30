// O "traço" de uma volta: velocidade, acelerador e freio em pontos iguais da pista.
//
// A telemetria mede o carro umas 4 vezes por segundo, em horários que não coincidem entre dois pilotos. Para
// comparar os dois na mesma curva, trocamos o relógio pela distância: velocidade × tempo = metros andados.
// Depois, dividimos a volta em POINTS - 1 pedaços iguais e estimamos o valor em cada ponto.

export type Sample = { t: number; speed: number; throttle: number; brake: number } // t: segundos desde o início da volta

export type Trace = {
  speed: number[] // km/h
  throttle: number[] // 0 a 100
  brake: number[] // 0 ou 1
  sectors: [number, number] // onde acabam os setores 1 e 2, de 0 a 1
}

export const POINTS = 251

const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v))

// null: medições demais faltando para desenhar uma volta honesta.
export function buildTrace(samples: Sample[], lapSeconds: number, s1: number, s2: number): Trace | null {
  const sorted = samples.filter((s) => s.t >= 0 && s.t <= lapSeconds).sort((a, b) => a.t - b.t)
  if (sorted.length < 100) return null
  const times = [0, ...sorted.map((s) => s.t), lapSeconds]
  if (times.some((t, i) => i > 0 && t - times[i - 1] > 2)) return null

  // Metros andados até cada medição. Entre duas, vale a média das velocidades.
  const metres: number[] = []
  let total = sorted[0].speed * sorted[0].t
  sorted.forEach((s, i) => {
    if (i > 0) total += ((s.speed + sorted[i - 1].speed) / 2) * (s.t - sorted[i - 1].t)
    metres.push(total)
  })
  const last = sorted[sorted.length - 1]
  const lap = total + last.speed * (lapSeconds - last.t)

  // Valor em um ponto da volta, em linha reta entre as duas medições vizinhas.
  const at = (where: number[], x: number, value: (s: Sample) => number) => {
    const next = where.findIndex((w) => w >= x)
    if (next === 0) return value(sorted[0])
    if (next === -1) return value(last)
    const share = (x - where[next - 1]) / (where[next] - where[next - 1] || 1)
    return value(sorted[next - 1]) + (value(sorted[next]) - value(sorted[next - 1])) * share
  }

  const points = Array.from({ length: POINTS }, (_, i) => (i / (POINTS - 1)) * lap)
  const clock = sorted.map((s) => s.t)
  const placeAt = (seconds: number) => {
    const next = clock.findIndex((t) => t >= seconds)
    if (next <= 0) return next === 0 ? 0 : 1
    const share = (seconds - clock[next - 1]) / (clock[next] - clock[next - 1] || 1)
    return Math.round(((metres[next - 1] + (metres[next] - metres[next - 1]) * share) / lap) * 1000) / 1000
  }

  return {
    speed: points.map((x) => Math.round(at(metres, x, (s) => s.speed))),
    // A fonte às vezes manda 104 no lugar de 100.
    throttle: points.map((x) => Math.round(at(metres, x, (s) => clamp(s.throttle, 100)))),
    brake: points.map((x) => (at(metres, x, (s) => (s.brake > 0 ? 1 : 0)) >= 0.5 ? 1 : 0)),
    sectors: [placeAt(s1), placeAt(s1 + s2)],
  }
}

// ---------- Conferência ----------
// Em alguns GPs de 2026 a fonte manda a telemetria com defeito, de dois jeitos: com o relógio adiantado ou atrasado
// alguns segundos (dá para acertar) ou embaralhada (não dá). Para descobrir, comparamos cada volta com a referência
// da pista: em cada ponto, a velocidade do meio entre todos os carros. Um carro com defeito não mexe nela.

export function referenceSpeed(traces: Trace[]): number[] | null {
  if (traces.length < 5) return null
  return Array.from({ length: POINTS }, (_, i) => traces.map((t) => t.speed[i]).sort((a, b) => a - b)[traces.length >> 1])
}

// O quanto dois desenhos se parecem (correlação de Pearson): 1 é o mesmo desenho, 0 é nenhuma relação.
export function similarity(speed: number[], reference: number[]): number {
  const mean = (list: number[]) => list.reduce((sum, v) => sum + v, 0) / list.length
  const [ma, mb] = [mean(speed), mean(reference)]
  let both = 0
  let a = 0
  let b = 0
  speed.forEach((v, i) => {
    both += (v - ma) * (reference[i] - mb)
    a += (v - ma) ** 2
    b += (reference[i] - mb) ** 2
  })
  return a > 0 && b > 0 ? both / Math.sqrt(a * b) : 0
}

export const CLOCK_SLACK = 4 // segundos de folga, antes e depois da volta, para procurar o relógio certo
const GOOD = 0.95 // daqui para cima não mexemos: acertar uma volta boa apagaria diferenças de verdade
const USABLE = 0.9 // daqui para baixo, mesmo com o relógio acertado, a volta não é confiável

// null: não há volta confiável para desenhar.
export function checkedTrace(samples: Sample[], lapSeconds: number, s1: number, s2: number, reference: number[]): Trace | null {
  const at = (offset: number) => {
    const trace = buildTrace(samples.map((s) => ({ ...s, t: s.t - offset })), lapSeconds, s1, s2)
    return { trace, score: trace ? similarity(trace.speed, reference) : -1 }
  }
  let best = at(0)
  if (best.score < GOOD) {
    for (let offset = -CLOCK_SLACK; offset <= CLOCK_SLACK; offset += 0.25) {
      const tried = at(offset)
      if (tried.score > best.score) best = tried
    }
  }
  return best.score >= USABLE ? best.trace : null
}

// Pedaços da volta com o pé no freio: [início, fim], em índices.
export function brakeZones(brake: number[]): [number, number][] {
  const zones: [number, number][] = []
  brake.forEach((on, i) => {
    if (!on) return
    const current = zones[zones.length - 1]
    if (current && current[1] === i - 1) current[1] = i
    else zones.push([i, i])
  })
  return zones
}
