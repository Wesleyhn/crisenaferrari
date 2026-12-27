import { helmetOf } from '../avatars.ts'
import { FERRARI_SLUG } from '../f1/names.ts'

type DriverLike = { id: number; slug: string; lastName: string; team?: number | { slug: string } | null }

// Os dois pilotos da Ferrari, em ordem alfabética (precisa da equipe carregada: depth 1).
// Se um reserva correu pela equipe, ela tem três no banco: ficam os titulares, que são os que têm capacete próprio.
export const ferrariLineup = <T extends DriverLike>(drivers: T[]): T[] =>
  drivers
    .filter((d) => d.team && typeof d.team === 'object' && d.team.slug === FERRARI_SLUG)
    .sort((a, b) => Number(Boolean(helmetOf(b.slug))) - Number(Boolean(helmetOf(a.slug))))
    .slice(0, 2)
    .sort((a, b) => a.lastName.localeCompare(b.lastName, 'pt-BR'))
