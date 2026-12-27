// Piloto principal: quem pode trocar, e quando. Funções puras; o banco fica em collection-db.ts.
//
// Até fecharem os palpites do 1º GP da temporada, a troca é livre. Dali até o fim do ano, cada
// torcedor tem UMA troca. Escolher pela primeira vez nunca gasta a troca, e quem segue um piloto
// que saiu do grid (sem capacete em avatars.ts) também troca sem gastar.
export const FIRST_LOCK_SEASON = 2027

export type DriverLock = 'free' | 'last' | 'used'

export function driverLock(o: {
  now: Date
  lockAt: string | null // quando os palpites do 1º GP do ano fecham (null = sem trava este ano)
  changedAt?: string | null // última troca que gastou o direito
  hasDriver: boolean
  onGrid: boolean
}): DriverLock {
  if (!o.lockAt || o.now < new Date(o.lockAt)) return 'free'
  if (!o.hasDriver || !o.onGrid) return 'free'
  // Troca de uma temporada passada não conta: ela é anterior à trava deste ano.
  return o.changedAt && new Date(o.changedAt) >= new Date(o.lockAt) ? 'used' : 'last'
}

// Equipe principal: livre até o mesmo prazo. Depois, quem já escolheu fica com ela até o fim do ano,
// para ninguém pular para a torcida que está ganhando o duelo. Quem nunca escolheu ainda pode, uma vez.
export const teamLocked = (o: { started: boolean; hasTeam: boolean }) => o.started && o.hasTeam

// O ano no Brasil: no servidor o relógio é UTC, e o ano viraria 3 horas antes.
export const seasonOf = (now: Date) => Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(now))
