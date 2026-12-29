// Regras do bolão. Só funções puras (entra dado, sai resultado): nada de banco nem de tela.
// Por isso dá para testar tudo em score.test.ts com `npm test`.
//
// Os pontos NÃO ficam gravados no banco: são calculados a partir do palpite e do resultado
// oficial. Se a FIA punir alguém depois da corrida, o robô corrige o resultado e o ranking
// se ajusta sozinho.

export const POINTS = {
  podiumExact: 5, // acertou o piloto e a posição
  podiumAny: 2, // o piloto subiu ao pódio, mas em outra posição
  pole: 5, // quem largou em 1º
  ferrariExact: 5, // posição exata de uma Ferrari
  ferrariNear: 2, // errou por uma posição
} as const

export const MAX_POINTS = POINTS.podiumExact * 3 + POINTS.pole + POINTS.ferrariExact * 2

// O convite, igual na página, no molde de carregamento e na prévia do link. A Ferrari está no palpite de todos,
// inclusive no de quem torce para outra equipe: é a graça do bolão daqui.
export const POOL_HOOK = 'Você entende mais que a estratégia da Ferrari?'
export const POOL_INVITE = `Palpite no pódio, em quem larga em 1º e no tamanho da crise: onde chegam as duas Ferraris. Até ${MAX_POINTS} pontos por GP, torça você para quem torcer.`

// Posição 0 = "não termina a corrida".
export const DNF = 0
export const LAST_POSITION = 22 // 11 equipes, 2 carros cada

// driver = null só nos palpites antigos, que diziam "melhor" e "outra" Ferrari, sem o nome.
export type FerrariPlace = { driver: number | null; position: number }

// "Hamilton 3º", ou só "3º" nos palpites antigos, sem nome.
export const ferrariText = (f: FerrariPlace, nameOf: (id?: number | null) => string) =>
  `${f.driver ? `${nameOf(f.driver)} ` : ''}${f.position === DNF ? 'fora' : `${f.position}º`}`

export type Pick = {
  podium: [number, number, number] // ids dos pilotos em 1º, 2º e 3º
  pole: number
  ferraris: [FerrariPlace, FerrariPlace] // a melhor primeiro
}

export type Outcome = {
  podium: (number | null)[]
  pole: number | null
  ferraris: FerrariPlace[]
}

type ResultLine = { driver: number; team: number; position?: number | null; positionText?: string | null; grid?: number | null }

// Melhor Ferrari primeiro; quem não termina vai para o fim.
export const sortFerraris = (places: FerrariPlace[]) => {
  const order = ({ position }: FerrariPlace) => (position === DNF ? Infinity : position)
  return [...places].sort((a, b) => order(a) - order(b) || 0)
}

// Do resultado oficial, tira só o que o bolão precisa.
export function outcomeFrom(results: ResultLine[], ferrariTeamId: number | null): Outcome {
  const at = (position: number) => results.find((r) => r.position === position)?.driver ?? null
  return {
    podium: [at(1), at(2), at(3)],
    pole: results.find((r) => r.grid === 1)?.driver ?? null,
    ferraris: sortFerraris(
      results
        .filter((r) => r.team === ferrariTeamId)
        // positionText é "5" para quem se classificou e uma letra ("R", "D", "W") para quem não.
        .map((r) => ({ driver: r.driver, position: /^\d+$/.test(r.positionText ?? '') && r.position ? r.position : DNF })),
    ),
  }
}

export type Score = { total: number; exact: number; podium: number; pole: number; ferraris: number }

export function scorePick(pick: Pick, outcome: Outcome): Score {
  let exact = 0

  const podium = pick.podium.reduce((sum, driver, i) => {
    if (driver === outcome.podium[i]) {
      exact++
      return sum + POINTS.podiumExact
    }
    return outcome.podium.includes(driver) ? sum + POINTS.podiumAny : sum
  }, 0)

  const poleHit = outcome.pole !== null && pick.pole === outcome.pole
  if (poleHit) exact++
  const pole = poleHit ? POINTS.pole : 0

  // Palpite com nome: compara com a posição daquele piloto. Palpite antigo: melhor com melhor, outra com outra.
  const named = pick.ferraris.every((f) => f.driver !== null)
  const ferraris = pick.ferraris.reduce((sum, { driver, position: guess }, i) => {
    const real = (named ? outcome.ferraris.find((f) => f.driver === driver) : outcome.ferraris[i])?.position
    if (real === undefined) return sum // esse piloto não correu, ou a Ferrari correu com um carro só
    if (guess === real) {
      exact++
      return sum + POINTS.ferrariExact
    }
    const bothFinished = guess !== DNF && real !== DNF
    return bothFinished && Math.abs(guess - real) === 1 ? sum + POINTS.ferrariNear : sum
  }, 0)

  return { total: podium + pole + ferraris, exact, podium, pole, ferraris }
}

// Ranking: mais pontos; empate, mais acertos exatos; se continuar, dividem a posição.
export function rank<T extends { points: number; exact: number }>(rows: T[]): (T & { position: number })[] {
  const sorted = [...rows].sort((a, b) => b.points - a.points || b.exact - a.exact)
  let position = 0
  return sorted.map((row, i) => {
    const prev = sorted[i - 1]
    if (!prev || prev.points !== row.points || prev.exact !== row.exact) position = i + 1
    return { ...row, position }
  })
}

// Os palpites fecham quando a classificação começa (ela define quem larga em 1º).
export const closesAt = (race: { raceStart: string; sessions?: { qualifying?: string | null } | null }) =>
  race.sessions?.qualifying ?? race.raceStart

// Confere o que veio do formulário. Devolve o palpite pronto ou a mensagem de erro.
// raw.ferraris: um item por piloto da Ferrari, montado no servidor (os nomes não vêm do navegador).
export function parsePick(raw: { podium: unknown[]; pole: unknown; ferraris: { driver: number; position: unknown }[] }, driverIds: number[]): Pick | string {
  const podium = raw.podium.map(Number)
  const pole = Number(raw.pole)
  if (podium.length !== 3 || [...podium, pole].some((id) => !driverIds.includes(id))) {
    return 'Escolha os três pilotos do pódio e quem larga em 1º.'
  }
  if (new Set(podium).size !== 3) return 'O mesmo piloto não pode aparecer duas vezes no pódio.'

  // '' viraria 0 ("não termina") no Number(): o campo vazio precisa ser barrado antes.
  if (raw.ferraris.length !== 2 || raw.ferraris.some((f) => typeof f.position !== 'string' || !/^\d{1,2}$/.test(f.position))) {
    return 'Escolha onde chegam os dois pilotos da Ferrari. Se os nomes não aparecem, atualize a página.'
  }
  const ferraris = raw.ferraris.map((f) => ({ driver: f.driver, position: Number(f.position) }))
  if (ferraris.some((f) => f.position > LAST_POSITION)) return 'Posição inválida para a Ferrari.'
  if (ferraris[0].position === ferraris[1].position && ferraris[0].position !== DNF) return 'As duas Ferraris não podem chegar na mesma posição.'

  return { podium: podium as Pick['podium'], pole, ferraris: sortFerraris(ferraris) as Pick['ferraris'] }
}
