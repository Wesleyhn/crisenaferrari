import type { Payload } from 'payload'
import type { Fan, Partner } from '@/payload-types'
import { isNewAccount, partnerState } from './state'

export type ClaimState = { ok?: boolean; error?: string }

// Parceiro pelo endereço da página. Desligado = como se não existisse.
export async function findPartner(p: Payload, slug: string): Promise<Partner | null> {
  const { docs } = await p.find({ collection: 'partners', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  return docs[0] && partnerState(docs[0]) !== 'off' ? docs[0] : null
}

export async function hasClaimed(p: Payload, partnerId: number, fanId: number) {
  const { totalDocs } = await p.count({
    collection: 'partner-claims',
    where: { and: [{ partner: { equals: partnerId } }, { fan: { equals: fanId } }] },
  })
  return totalDocs > 0
}

// Entrega o capacete e anota de onde a pessoa veio. Um resgate por torcedor em cada parceria.
export async function claimHelmet(p: Payload, fan: Fan, slug: string, now = new Date()): Promise<ClaimState> {
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  const partner = await findPartner(p, slug)
  if (!partner) return { error: 'Esta parceria não está mais no ar.' }
  // Já resgatou: não entrega de novo, para a equipe poder tirar o capacete de alguém.
  if (await hasClaimed(p, partner.id, fan.id)) return { ok: true }
  if (partnerState(partner, now) !== 'open') return { error: 'O prazo desta parceria já terminou.' }

  // Primeiro o capacete, depois o registro: se algo falhar no meio, basta clicar de novo.
  await p.update({
    collection: 'fans',
    id: fan.id,
    data: {
      helmets: [...new Set([...(fan.helmets ?? []), partner.helmet])],
      // Quem ainda não escolheu capacete já sai usando este.
      ...(!fan.avatar && { avatar: partner.helmet }),
    },
    depth: 0,
  })
  try {
    await p.create({
      collection: 'partner-claims',
      data: { partner: partner.id, fan: fan.id, newAccount: isNewAccount(fan.createdAt, now) },
      depth: 0,
    })
  } catch (err) {
    // Dois cliques ao mesmo tempo: o outro já registrou (parceiro + torcedor é único).
    if (!(await hasClaimed(p, partner.id, fan.id))) throw err
  }
  return { ok: true }
}
