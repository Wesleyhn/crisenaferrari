import { AVATARS } from './avatars.ts'

// "Prima Ora" (do italiano "della prima ora": quem está junto desde a primeira hora).
// É o selo dos 100 primeiros torcedores do site. Não se compra e não se transfere.
export const PRIMA_ORA_LIMIT = 100

export const primaOraLabel = (number: number) => `Prima Ora nº ${number}`

// Capacete exclusivo só vale para quem tem o número. O servidor usa isto ao salvar o perfil:
// esconder a opção na tela não basta, porque qualquer um pode enviar o formulário à mão.
export function canUseAvatar(avatar: keyof typeof AVATARS, founderNumber: number | null | undefined) {
  const { founderOnly } = AVATARS[avatar] as { founderOnly?: boolean }
  return !founderOnly || Boolean(founderNumber)
}
