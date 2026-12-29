// Avatares prontos: capacetes desenhados em SVG, nas cores da Ferrari e da Itália.
// Sem envio de foto: nada para moderar, nada para armazenar e nenhum dado pessoal (LGPD).
// shell = casco, stripe = detalhes da pintura, visor = viseira.
// ring = anel em volta, só nos especiais; com ringTo, vira um degradê de ring até ringTo. founderOnly: só para quem tem o selo Prima Ora.
// edition: edição especial, com pintura própria (helmet-art.ts). Quem palpita no bolão do GP "race" ganha.
// Sem race, só o painel libera (Torcedores → Capacetes liberados) e ninguém mais fica sabendo dela.
// Com partner, quem entrega é o link de uma parceria (coleção Parceiros do painel).
// driver: capacete de piloto (slug dele no site). Só veste quem o tem como piloto principal, e trocar de
// piloto troca o capacete. Estes são os pilotos do grid de 2027. scoop = entrada de ar, strip = faixa da viseira.
export type Avatar = {
  label: string
  shell: string
  stripe: string
  visor: string
  ring?: string
  ringTo?: string
  founderOnly?: boolean
  edition?: { race?: string; partner?: boolean }
  driver?: string
  scoop?: string
  strip?: string
}

export const AVATARS = {
  rosso: { label: 'Rosso Corsa', shell: '#d91720', stripe: '#f5f5ee', visor: '#1a1a1e' },
  giallo: { label: 'Giallo Modena', shell: '#f7c600', stripe: '#d91720', visor: '#1a1a1e' },
  nero: { label: 'Nero', shell: '#111114', stripe: '#d91720', visor: '#6b6b73' },
  bianco: { label: 'Bianco', shell: '#f5f5ee', stripe: '#d91720', visor: '#1a1a1e' },
  tricolore: { label: 'Tricolore', shell: '#f5f5ee', stripe: '#009246', visor: '#ce2b37' },
  verde: { label: 'Verde Italia', shell: '#009246', stripe: '#f5f5ee', visor: '#1a1a1e' },
  azzurro: { label: 'Azzurro', shell: '#1f6fd1', stripe: '#f5f5ee', visor: '#1a1a1e' },
  carbonio: { label: 'Carbonio', shell: '#3a3a40', stripe: '#9a9aa2', visor: '#d91720' },
  oro: { label: 'Oro', shell: '#c99a2e', stripe: '#fff1b8', visor: '#d91720', ring: '#e8c15a', founderOnly: true },
  bahrein: { label: 'Bahrein Notte', shell: '#14244f', stripe: '#c8102e', visor: '#e98a1c', ring: '#c8102e', edition: { race: '2027-bahrein' } },
  monaco: { label: 'Monaco Rosa', shell: '#e283ad', stripe: '#f7c3d8', visor: '#4b2140', ring: '#e283ad', edition: {} },
  fiorano: { label: 'Fiorano', shell: '#8a0f18', stripe: '#f7c600', visor: '#c9942a', ring: '#f7c600', scoop: '#e3b34a', strip: '#fff1b8', edition: {} },
  toro: { label: 'Toro in Crisi', shell: '#172c6b', stripe: '#e0142d', visor: '#f2b705', ring: '#ffc906', scoop: '#ffc906', strip: '#fff0a8', edition: { partner: true } },
  acca: { label: 'Acca Verdeoro', shell: '#f5f5ee', stripe: '#e10600', visor: '#2a2a30', ring: '#f5f5ee', scoop: '#e10600', strip: '#e10600', edition: { partner: true } },
  seta: { label: 'Seta Rossa', shell: '#f7f3ea', stripe: '#c4152f', visor: '#5a2a2c', ring: '#dc9f88', scoop: '#c4152f', strip: '#dc9f88', edition: { partner: true } },
  brasiliano: { label: 'Toro Brasiliano', shell: '#04102f', stripe: '#ff1f3d', visor: '#1c2550', ring: '#7a8cff', scoop: '#ffdc1a', strip: '#ffdc1a', edition: { partner: true } },
  cuore: { label: 'Cuore Brasiliano', shell: '#f7f7f4', stripe: '#f7f7f4', visor: '#12957f', ring: '#3fe0c0', scoop: '#f4b61c', strip: '#b4f5e4', edition: { partner: true } },
  rubino: { label: "Rubino d'Oro", shell: '#f8f8f6', stripe: '#f8f8f6', visor: '#c9962a', ring: '#e3101c', ringTo: '#ffc21f', scoop: '#d8121c', strip: '#f8f8f6', edition: { partner: true } },
  hamilton: { label: 'Hamilton', shell: '#f7e600', stripe: '#d91720', visor: '#2a2a30', ring: '#f7e600', strip: '#d91720', driver: 'hamilton' },
  leclerc: { label: 'Leclerc', shell: '#d91720', stripe: '#f5f5ee', visor: '#2a2a30', ring: '#8fd0f5', scoop: '#fff', strip: '#8fd0f5', driver: 'leclerc' },
  antonelli: { label: 'Antonelli', shell: '#f5f5ee', stripe: '#009246', visor: '#2a2a30', ring: '#5cc4f2', strip: '#d91720', driver: 'antonelli' },
  russell: { label: 'Russell', shell: '#4db7f2', stripe: '#0b0b0c', visor: '#2a2a30', ring: '#4db7f2', strip: '#4db7f2', driver: 'russell' },
  norris: { label: 'Norris', shell: '#c9f51a', stripe: '#0b0b0c', visor: '#2a2a30', ring: '#c9f51a', strip: '#c9f51a', driver: 'norris' },
  piastri: { label: 'Piastri', shell: '#0d2430', stripe: '#d4ee1c', visor: '#7a1f1a', ring: '#ff4a3d', scoop: '#ff4a3d', strip: '#f5f5ee', driver: 'piastri' },
  verstappen: { label: 'Verstappen', shell: '#f5f5ee', stripe: '#d3122a', visor: '#2a2a30', ring: '#1f3fae', strip: '#f5f5ee', driver: 'max-verstappen' },
  hadjar: { label: 'Hadjar', shell: '#5a22b0', stripe: '#ffd91a', visor: '#2a2a30', ring: '#7d3fe0', strip: '#ffd91a', driver: 'hadjar' },
  lawson: { label: 'Lawson', shell: '#f5f5ee', stripe: '#f0579b', visor: '#2a2a30', ring: '#f0579b', strip: '#f0579b', driver: 'lawson' },
  lindblad: { label: 'Lindblad', shell: '#1f49d6', stripe: '#7dff3a', visor: '#2a2a30', ring: '#7dff3a', strip: '#e5202b', driver: 'arvid-lindblad' },
  gasly: { label: 'Gasly', shell: '#1250c4', stripe: '#1250c4', visor: '#2a2a30', ring: '#1250c4', scoop: '#f5f5ee', strip: '#f5f5ee', driver: 'gasly' },
  colapinto: { label: 'Colapinto', shell: '#74bdf0', stripe: '#0b0b0c', visor: '#2a2a30', ring: '#74bdf0', scoop: '#f2b632', strip: '#74bdf0', driver: 'colapinto' },
  bortoleto: { label: 'Bortoleto', shell: '#009c3b', stripe: '#ffd500', visor: '#2a2a30', ring: '#009c3b', strip: '#ffd500', driver: 'bortoleto' },
  hulkenberg: { label: 'Hülkenberg', shell: '#ecebe4', stripe: '#8c8c94', visor: '#2a2a30', ring: '#ff6a13', scoop: '#ff6a13', strip: '#ff6a13', driver: 'hulkenberg' },
  camara: { label: 'Câmara', shell: '#f5f5ee', stripe: '#009c3b', visor: '#2a2a30', ring: '#ffd500', strip: '#ffd500', driver: 'rafael-camara' },
  bearman: { label: 'Bearman', shell: '#1766e0', stripe: '#f5f5ee', visor: '#2a2a30', ring: '#e4ff1a', scoop: '#e4ff1a', strip: '#e4ff1a', driver: 'bearman' },
  sainz: { label: 'Sainz', shell: '#d91720', stripe: '#ffd21a', visor: '#2a2a30', ring: '#d91720', strip: '#ffd21a', driver: 'sainz' },
  albon: { label: 'Albon', shell: '#e6e9ee', stripe: '#1450d2', visor: '#2a2a30', ring: '#b9c0cc', strip: '#1450d2', driver: 'albon' },
  alonso: { label: 'Alonso', shell: '#ffdc1e', stripe: '#ffdc1e', visor: '#1c7f96', ring: '#ffdc1e', scoop: '#1aa3b8', strip: '#4cc3d6', driver: 'alonso' },
  stroll: { label: 'Stroll', shell: '#1c1c21', stripe: '#33333a', visor: '#4a4a54', ring: '#1c7a66', scoop: '#8c8c94', strip: '#8c8c94', driver: 'stroll' },
  perez: { label: 'Pérez', shell: '#2fe05a', stripe: '#0b0b0c', visor: '#2a2a30', ring: '#2fe05a', strip: '#d91720', driver: 'perez' },
  bottas: { label: 'Bottas', shell: '#17171b', stripe: '#2f8fe8', visor: '#2a2a30', ring: '#2f8fe8', strip: '#2f8fe8', driver: 'bottas' },
} satisfies Record<string, Avatar>

export type AvatarKey = keyof typeof AVATARS
export const DEFAULT_AVATAR: AvatarKey = 'rosso'

export const avatarOptions = (Object.keys(AVATARS) as AvatarKey[]).map((value) => ({ label: AVATARS[value].label, value }))
// As edições especiais, e a que vale para um GP (se houver).
export const EDITIONS = avatarOptions.filter((o) => 'edition' in AVATARS[o.value])
export const isPartnerHelmet = (key: AvatarKey) => Boolean((AVATARS[key] as Avatar).edition?.partner)
export const PARTNER_EDITIONS = EDITIONS.filter((o) => isPartnerHelmet(o.value))
export const raceOf = (key: AvatarKey) => (AVATARS[key] as Avatar).edition?.race
export const editionForRace = (slug: string) => EDITIONS.find((o) => raceOf(o.value) === slug)

// Capacetes de piloto: slug do piloto → capacete. Quem não está aqui não corre nesta temporada.
const DRIVER_HELMETS = new Map(avatarOptions.flatMap(({ value }) => {
  const slug = (AVATARS[value] as Avatar).driver
  return slug ? [[slug, value] as const] : []
}))
export const helmetOf = (driverSlug?: string | null) => (driverSlug ? DRIVER_HELMETS.get(driverSlug) : undefined)
export const isDriverHelmet = (key: unknown) => isAvatarKey(key) && Boolean((AVATARS[key] as Avatar).driver)
// O que o formulário envia em vez do nome do capacete: o servidor descobre qual é pelo piloto principal.
export const DRIVER_AVATAR = 'piloto'

export const isAvatarKey = (value: unknown): value is AvatarKey => typeof value === 'string' && value in AVATARS

// Carros da Ferrari na Hypercar do WEC que o torcedor pode escolher.
export const WEC_CAR_NUMBERS = ['50', '51', '83'] as const
