import { createHmac, timingSafeEqual } from 'node:crypto'

// Link de descadastro sem precisar entrar na conta.
// O link leva o id do torcedor e uma ASSINATURA (HMAC) feita com o PAYLOAD_SECRET.
// Só o servidor conhece o segredo, então ninguém consegue montar o link de outra pessoa
// trocando o número do id: a assinatura não bateria.
const sign = (fanId: number) =>
  createHmac('sha256', process.env.PAYLOAD_SECRET || '').update(`newsletter:${fanId}`).digest('base64url')

export const unsubscribeToken = sign

export function verifyUnsubscribeToken(fanId: number, token: string) {
  if (!Number.isInteger(fanId) || !token) return false
  const expected = Buffer.from(sign(fanId))
  const given = Buffer.from(token)
  // timingSafeEqual: compara sem "vazar" pelo tempo de resposta quantos caracteres acertou.
  return expected.length === given.length && timingSafeEqual(expected, given)
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SERVER_URL || 'https://crisenaferrari.com.br').replace(/\/$/, '')

export const unsubscribeUrls = (fanId: number) => {
  const query = `f=${fanId}&t=${unsubscribeToken(fanId)}`
  return {
    page: `${siteUrl()}/newsletter/sair?${query}`, // link no rodapé do e-mail
    oneClick: `${siteUrl()}/api/newsletter/sair?${query}`, // botão "Cancelar inscrição" do Gmail/Apple Mail
  }
}
