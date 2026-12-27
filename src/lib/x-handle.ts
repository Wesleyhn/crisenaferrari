// O @ de um perfil do X. Quem cadastra pode colar "@pagina", "pagina" ou o link inteiro:
// guardamos só o nome, e o endereço é sempre montado por nós. Assim ninguém consegue
// colocar no site um link para outro lugar por engano.
export function cleanXHandle(value: unknown) {
  const text = String(value ?? '').trim()
  const fromUrl = text.match(/^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/@?([^/?#]+)/i)?.[1]
  return fromUrl ?? text.replace(/^@/, '')
}

export const isXHandle = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9_]{1,15}$/.test(value)

export const xUrl = (handle: string) => `https://x.com/${handle}`
