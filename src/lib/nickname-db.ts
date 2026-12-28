import type { Payload } from 'payload'

// O nickname já é de outra pessoa? (O índice único do banco é quem garante; isto dá a mensagem certa.)
export const nicknameTaken = async (p: Payload, handle: string, fanId: number) =>
  (await p.count({ collection: 'fans', where: { handle: { equals: handle }, id: { not_equals: fanId } } })).totalDocs > 0

export const takenMessage = (handle: string) => `@${handle} já tem dono. Escolha outro nickname.`
