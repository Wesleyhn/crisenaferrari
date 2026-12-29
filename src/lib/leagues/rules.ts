// Regras das ligas do bolão. Só funções puras, testadas em rules.test.ts.
// A liga não muda o jogo: usa os mesmos palpites e pontos do ranking geral, só entre os membros.
export const NAME_MIN = 3
export const NAME_MAX = 30
export const MAX_LEAGUES = 10 // de quantas ligas uma pessoa participa
export const MAX_MEMBERS = 100

export const CODE_LENGTH = 10
// Sem 0, 1, l e o: ninguém erra ao digitar.
export const CODE_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789'
export const isLeagueCode = (v: unknown): v is string => typeof v === 'string' && /^[a-kmnp-z2-9]{10}$/.test(v)

export const cleanLeagueName = (v: unknown) => (typeof v === 'string' ? v.normalize('NFC').trim().replace(/\s+/g, ' ') : '')

// Recebe o nome já limpo. Sem ponto, barra nem dois-pontos: assim o nome da liga não vira link de propaganda.
export function leagueNameProblem(name: string): string | null {
  if (name.length < NAME_MIN || name.length > NAME_MAX) return `O nome da liga precisa ter de ${NAME_MIN} a ${NAME_MAX} caracteres.`
  if (!/^[\p{Script=Latin}\p{N} '’&!?#+_-]+$/u.test(name)) return 'No nome da liga, use só letras, números, espaço e os sinais \' & ! ? # + _ -.'
  if (!/[\p{L}\p{N}]/u.test(name)) return 'O nome da liga precisa ter pelo menos uma letra ou número.'
  return null
}

type Scored = { fanId: number; points: number; exact: number; races: number }
type Member = { fanId: number; name: string }

// A classificação da liga: quem já pontuou, na ordem do ranking geral (que já vem ordenado e com os empates),
// e depois quem ainda não tem corrida, por nome e sem posição.
export function standings<M extends Member>(members: M[], ranking: Scored[]) {
  const byId = new Map(members.map((m) => [m.fanId, m]))
  const played = ranking.flatMap((r) => {
    const member = byId.get(r.fanId)
    return member ? [{ ...member, points: r.points, exact: r.exact, races: r.races }] : []
  })
  let position = 0
  const rows = played.map((row, i) => {
    const prev = played[i - 1]
    if (!prev || prev.points !== row.points || prev.exact !== row.exact) position = i + 1
    return { ...row, position: position as number | null }
  })
  const seen = new Set(played.map((r) => r.fanId))
  const waiting = members
    .filter((m) => !seen.has(m.fanId))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    .map((m) => ({ ...m, points: 0, exact: 0, races: 0, position: null }))
  return [...rows, ...waiting]
}
