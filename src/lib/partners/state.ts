// A parceria aceita resgates agora? Função pura: o relógio que vale é o do servidor.
// off = rascunho (a página nem existe); ended = passou do prazo (a página explica, mas não entrega).
export type PartnerState = 'off' | 'open' | 'ended'

export function partnerState(partner: { active?: boolean | null; endsAt: string }, now = new Date()): PartnerState {
  if (!partner.active) return 'off'
  return now < new Date(partner.endsAt) ? 'open' : 'ended'
}

// Veio pela parceria ou já era de casa? Vale como nova a conta criada até 1 dia antes do resgate:
// dá tempo de confirmar o e-mail e voltar para a página do parceiro.
const NEW_ACCOUNT_MS = 24 * 60 * 60 * 1000

export const isNewAccount = (createdAt: string, now = new Date()) => now.getTime() - new Date(createdAt).getTime() <= NEW_ACCOUNT_MS
