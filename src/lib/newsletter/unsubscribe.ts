import { payload } from '@/lib/payload'
import { verifyUnsubscribeToken } from './token'

// Desliga a newsletter de um torcedor, se a assinatura do link for válida.
export async function unsubscribe(fanIdRaw: unknown, token: unknown) {
  const fanId = Number(fanIdRaw)
  if (!verifyUnsubscribeToken(fanId, String(token ?? ''))) return false
  const p = await payload()
  const { docs } = await p.find({ collection: 'fans', where: { id: { equals: fanId } }, limit: 1, depth: 0 })
  if (docs[0]?.newsletter) {
    await p.update({ collection: 'fans', id: fanId, data: { newsletter: false, newsletterConsentAt: null } })
  }
  return true // já estava fora (ou a conta foi apagada): para quem clicou, o resultado é o mesmo
}
