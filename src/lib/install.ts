// Instalar o site como app (PWA). Cada aparelho tem um caminho, e só o navegador sabe qual é o dele.

export type Device = 'ios' | 'android' | 'desktop'

// O iPad se apresenta como Mac; o que entrega é a tela de toque, que Mac não tem.
export function deviceOf(userAgent: string, maxTouchPoints: number): Device {
  if (/android/i.test(userAgent)) return 'android'
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios'
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return 'ios'
  return 'desktop'
}
