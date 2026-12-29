import { AVATARS, DEFAULT_AVATAR, isAvatarKey, type Avatar } from '@/lib/avatars'
import { HELMET_ART, type ArtLayer } from '@/lib/helmet-art'

type Props = { avatar?: string | null; className?: string; title?: string }

const INK = '#0b0b0c' // o traço preto
const SHELL = 'M103 42C97 23 81 12 60 12c-14 0-25 4-33 11L11 46c-1 2 0 4 2 5l5 4c-2 14-1 28 3 41 15 13 36 18 59 18h29c3 0 5-2 5-5l3-25c0-2 0-4-1-6z'

const layer = (l: ArtLayer, i: number) => (
  <path key={i} d={l.d} fill={l.fill ?? 'none'} stroke={l.stroke} strokeWidth={l.width} strokeLinecap="round" strokeLinejoin="round" opacity={l.opacity} />
)

// Anel em degradê sem <defs>: 24 faixas de cor, cada uma com um arco de cada lado, do alto à direita até embaixo.
const STEPS = 24
const point = (t: number) => `${(64 + 61.5 * Math.cos(t)).toFixed(2)} ${(64 + 61.5 * Math.sin(t)).toFixed(2)}`
const arc = (from: number, to: number) => `M${point(from)}A61.5 61.5 0 0 1 ${point(to)}`
const RING_ARCS = Array.from({ length: STEPS }, (_, i) => {
  const start = -0.97 // onde a primeira cor é mais forte
  const [from, to] = [(i / STEPS) * Math.PI - 0.01, ((i + 1) / STEPS) * Math.PI + 0.01] // sobra um pouco: sem frestas
  return { d: arc(start + from, start + to) + arc(start - to, start - from), mix: (1 - Math.cos(((i + 0.5) / STEPS) * Math.PI)) / 2 }
})
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const blend = (a: string, b: string, t: number) => {
  const end = channels(b)
  return `rgb(${channels(a).map((v, i) => Math.round(v + (end[i] - v) * t)).join(',')})`
}

// Capacete de corrida visto de lado, num círculo. Só SVG (sem estado): funciona no servidor e no navegador.
// Cada peça é uma camada, de baixo para cima. Luz e sombra são branco e preto transparentes, então servem para
// todas as cores e não precisam de <defs> com id (que se repetiria com vários capacetes na mesma página).
export default function HelmetAvatar({ avatar, className = 'size-12', title }: Props) {
  const key = isAvatarKey(avatar) ? avatar : DEFAULT_AVATAR
  const a: Avatar = AVATARS[key]
  const art = HELMET_ART[key] // as edições especiais e os pilotos têm
  return (
    <svg
      viewBox="0 0 128 128"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <circle cx="64" cy="64" r="64" fill="#2b2b31" />
      <circle cx="64" cy="64" r={a.ring ? 61.5 : 63} fill="none" stroke={a.ring ?? '#45454d'} strokeWidth={a.ring ? 5 : 2} />
      {a.ring && a.ringTo && RING_ARCS.map((r, i) => <path key={i} d={r.d} fill="none" stroke={blend(a.ring!, a.ringTo!, r.mix)} strokeWidth="5" />)}
      <g transform="translate(9.5 10.5) scale(.84)">
        {/* entrada de ar no topo */}
        <path d="M54 13 62 7c1-1 2-1 3-1l16 4c2 1 3 2 4 4l3 6z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="m64 9 16 4 2 4-21-5z" fill={a.scoop ?? a.stripe} />
        {/* casco, pintura da edição especial e a parte de baixo na sombra */}
        <path d={SHELL} fill={a.shell} />
        {art?.filter((l) => !l.top).map(layer)}
        <path d="M18 55c-2 14-1 28 3 41 15 13 36 18 59 18h29c3 0 5-2 5-5l1-10c-30 6-70 0-97-44z" fill="#000" opacity=".2" />
        {art?.filter((l) => l.top).map(layer)}
        {/* pintura comum: aerofólio, linha do alto e queixo */}
        <path d="M27 23 11 46c-1 2 0 4 2 5l5 4c8-3 14-9 17-17 2-5 1-11-8-15z" fill={a.stripe} />
        {!art && (
          <>
            <path d="M89 39c-1-6-5-11-12-12-12-3-25-4-38-3" fill="none" stroke={a.stripe} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M44 85c14 4 29 8 45 11l10 17H80c-14 0-27-2-38-6 6-6 7-14 2-22z" fill={a.stripe} />
            <path d="M44 85c14 4 29 8 45 11l10 17H80c-14 0-27-2-38-6 6-6 7-14 2-22z" fill="#000" opacity=".14" />
          </>
        )}
        {/* placa lateral, viseira e reflexo */}
        <path d="M104 42C86 37 64 36 50 40c-13 4-15 17-6 27 11 12 33 18 56 18 6 0 12-1 17-4z" fill={INK} />
        <path d="M102 46c-9-2-18-3-27-3-3 9-2 19 3 28 8 5 18 8 28 8 3 0 6-1 8-1z" fill={a.visor} />
        {a.strip && <path d="M102 46c-9-2-18-3-27-3l-1 5c10 0 20 1 30 4z" fill={a.strip} />}
        <path d="M80 46c6 0 12 0 17 1L88 74c-3-1-6-2-8-4-4-8-4-16 0-24z" fill="#fff" opacity=".22" />
        {/* parafuso da viseira, trava e presilha */}
        <circle cx="54" cy="55" r="7" fill="#3a3a41" />
        <circle cx="54" cy="55" r="3" fill="#a7a7ac" />
        <path d="m60 63 7 8" stroke="#6b6b73" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="29" cy="84" r="5" fill={INK} />
        <circle cx="29" cy="84" r="3" fill="#d8d8dc" />
        {/* entrada de ar do queixo, brilho e base */}
        <path d="m102 92 12-2-1 6-9 2z" fill={INK} />
        <path d="M44 20c6-3 14-4 22-3" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5" />
        <path d="M22 98c16 13 36 17 58 17h30" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        {/* contorno por cima de tudo */}
        <path d={SHELL} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
