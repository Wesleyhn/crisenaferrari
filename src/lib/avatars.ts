// Avatares prontos: capacetes desenhados em SVG, nas cores da Ferrari e da Itália.
// Sem envio de foto: nada para moderar, nada para armazenar e nenhum dado pessoal (LGPD).
// shell = casco, stripe = detalhes da pintura, visor = viseira.
// founderOnly: só para quem tem o selo Prima Ora (ver src/lib/prima-ora.ts).
export type Avatar = { label: string; shell: string; stripe: string; visor: string; founderOnly?: boolean }

export const AVATARS = {
  rosso: { label: 'Rosso Corsa', shell: '#d91720', stripe: '#f5f5ee', visor: '#1a1a1e' },
  giallo: { label: 'Giallo Modena', shell: '#f7c600', stripe: '#d91720', visor: '#1a1a1e' },
  nero: { label: 'Nero', shell: '#111114', stripe: '#d91720', visor: '#6b6b73' },
  bianco: { label: 'Bianco', shell: '#f5f5ee', stripe: '#d91720', visor: '#1a1a1e' },
  tricolore: { label: 'Tricolore', shell: '#f5f5ee', stripe: '#009246', visor: '#ce2b37' },
  verde: { label: 'Verde Italia', shell: '#009246', stripe: '#f5f5ee', visor: '#1a1a1e' },
  azzurro: { label: 'Azzurro', shell: '#1f6fd1', stripe: '#f5f5ee', visor: '#1a1a1e' },
  carbonio: { label: 'Carbonio', shell: '#3a3a40', stripe: '#9a9aa2', visor: '#d91720' },
  oro: { label: 'Oro', shell: '#c99a2e', stripe: '#fff1b8', visor: '#d91720', founderOnly: true },
} satisfies Record<string, Avatar>

export type AvatarKey = keyof typeof AVATARS
export const DEFAULT_AVATAR: AvatarKey = 'rosso'

export const avatarOptions = (Object.keys(AVATARS) as AvatarKey[]).map((value) => ({ label: AVATARS[value].label, value }))
export const isAvatarKey = (value: unknown): value is AvatarKey => typeof value === 'string' && value in AVATARS

// Carros da Ferrari na Hypercar do WEC que o torcedor pode escolher.
export const WEC_CAR_NUMBERS = ['50', '51', '83'] as const
