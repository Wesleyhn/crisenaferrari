import { createHmac, timingSafeEqual } from 'node:crypto'

// Link de um palpite: /palpite/<id>-<assinatura>.
// Antes do prazo ninguém pode ver o palpite dos outros. A assinatura, feita com o segredo do servidor, garante
// que só abre quem recebeu o link: trocar o número do id não funciona. Só o dono vê o link do seu.
const sign = (id: number) =>
  createHmac('sha256', process.env.PAYLOAD_SECRET || '').update(`palpite:${id}`).digest('base64url').slice(0, 22)

export const pickToken = (id: number) => `${id}-${sign(id)}`

// O id do palpite, ou null se o link foi inventado ou cortado.
export function readPickToken(token: string): number | null {
  const [, raw, signature] = /^(\d{1,9})-([\w-]{22})$/.exec(token) ?? []
  if (!raw) return null
  return timingSafeEqual(Buffer.from(sign(Number(raw))), Buffer.from(signature)) ? Number(raw) : null
}

// O X e o WhatsApp guardam a prévia de cada endereço. Palpite trocado = endereço novo (?v=) = prévia nova.
export const pickVersion = (updatedAt: string) => Math.floor(new Date(updatedAt).getTime() / 1000).toString(36)
