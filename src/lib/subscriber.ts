// Assinante: quem tem a data "Assinante até" no futuro. Hoje um ADM marca no painel;
// quando houver pagamento, é ele que vai gravar essa data. Venceu, deixa de valer sozinho.
export const isSubscriber = (fan: { subscriberUntil?: string | null } | null | undefined, now = new Date()) =>
  Boolean(fan?.subscriberUntil && new Date(fan.subscriberUntil) > now)
