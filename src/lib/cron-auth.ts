import { timingSafeEqual } from 'node:crypto'

// Só quem tem a chave secreta pode disparar os robôs. A Vercel envia
// "Authorization: Bearer <CRON_SECRET>" sozinha em cada execução do cron.
// Compara em "tempo constante": uma comparação comum (===) termina mais cedo no
// primeiro caractere diferente, e isso pode ser medido para adivinhar a chave.
export function isCronAuthorized(header: string | null) {
  const secret = process.env.CRON_SECRET
  if (!secret || !header) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(header)
  return expected.length === received.length && timingSafeEqual(expected, received)
}
