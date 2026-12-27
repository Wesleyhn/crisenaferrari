import { AVATARS, DRIVER_AVATAR, EDITIONS, helmetOf, isAvatarKey, isDriverHelmet, raceOf, type Avatar, type AvatarKey } from './avatars.ts'

// Coleção de capacetes: quem pode usar o quê. Funções puras; o banco fica em collection-db.ts.

// GP de uma edição, visto por um torcedor: já fechou? ele palpitou?
export type EditionRace = { slug: string; closed: boolean; picked: boolean }

// won = é dele; waiting = palpitou, libera quando o prazo fechar; open = ainda dá para ganhar; missed = perdeu.
export type EditionStatus = 'won' | 'waiting' | 'open' | 'missed'

// Devolve null para a edição que este torcedor nem deve ver (só liberada à mão, ou GP não cadastrado).
export function editionStatus(key: AvatarKey, granted: readonly string[], races: EditionRace[]): EditionStatus | null {
  if (granted.includes(key)) return 'won'
  const race = races.find((r) => r.slug === raceOf(key))
  if (!race) return null
  if (race.closed) return race.picked ? 'won' : 'missed'
  return race.picked ? 'waiting' : 'open'
}

export const wonEditions = (granted: readonly string[], races: EditionRace[]) =>
  EDITIONS.map((e) => e.value).filter((key) => editionStatus(key, granted, races) === 'won')

// O servidor usa isto ao salvar o perfil: esconder a opção na tela não basta, porque
// qualquer um pode enviar o formulário à mão.
export function canUseAvatar(avatar: unknown, fan: { founderNumber?: number | null; won: readonly string[]; driverSlug?: string | null }): avatar is AvatarKey {
  if (!isAvatarKey(avatar)) return false
  const a: Avatar = AVATARS[avatar]
  if (a.founderOnly) return Boolean(fan.founderNumber)
  if (a.driver) return a.driver === fan.driverSlug
  return a.edition ? fan.won.includes(avatar) : true
}

// O capacete que fica depois de salvar. O de piloto acompanha o piloto principal: quem trocou de
// piloto passa a usar o do novo, e quem ficou sem piloto (ou escolheu um sem capacete) volta ao padrão.
export function avatarToSave(raw: unknown, fan: Parameters<typeof canUseAvatar>[1]): AvatarKey | null {
  if (raw === DRIVER_AVATAR || isDriverHelmet(raw)) return helmetOf(fan.driverSlug) ?? null
  return canUseAvatar(raw, fan) ? raw : null
}

// Capacete que só a equipe libera (Fiorano, Monaco Rosa) e que não está mais entre os liberados da pessoa.
export function lostAvatar(avatar: unknown, granted: readonly string[]): boolean {
  if (!isAvatarKey(avatar)) return false
  const { edition }: Avatar = AVATARS[avatar]
  return Boolean(edition && !edition.race && !granted.includes(avatar))
}
