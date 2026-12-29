import type { Payload } from 'payload'
import type { Fan } from '@/payload-types'
import { cleanNickname, nicknameProblem } from './nickname'

// O nickname já é de outra pessoa? (O índice único do banco é quem garante; isto dá a mensagem certa.)
export const nicknameTaken = async (p: Payload, handle: string, fanId: number) =>
  (await p.count({ collection: 'fans', where: { handle: { equals: handle }, id: { not_equals: fanId } } })).totalDocs > 0

export const takenMessage = (handle: string) => `@${handle} já tem dono. Escolha outro nickname.`

// Confere e grava o nickname de quem está logado. Usado no primeiro acesso e no convite de liga.
export async function setNickname(p: Payload, fanId: number, raw: unknown): Promise<{ fan: Fan; error?: undefined } | { fan?: undefined; error: string }> {
  const handle = cleanNickname(raw)
  const problem = nicknameProblem(handle)
  if (problem) return { error: problem }
  if (await nicknameTaken(p, handle, fanId)) return { error: takenMessage(handle) }
  try {
    return { fan: await p.update({ collection: 'fans', id: fanId, data: { handle } }) }
  } catch (err) {
    // Duas pessoas pediram o mesmo nickname no mesmo instante: o banco só aceita a primeira.
    if (await nicknameTaken(p, handle, fanId)) return { error: takenMessage(handle) }
    throw err
  }
}
