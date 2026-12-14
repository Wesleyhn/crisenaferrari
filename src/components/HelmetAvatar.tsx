import { AVATARS, DEFAULT_AVATAR, isAvatarKey } from '@/lib/avatars'

type Props = { avatar?: string | null; className?: string; title?: string }

// Capacete visto de lado, num círculo. Só SVG (sem estado): funciona no servidor e no navegador.
// O contorno escuro e o fundo cinza deixam até o capacete preto visível no tema escuro.
export default function HelmetAvatar({ avatar, className = 'size-12', title }: Props) {
  const a = AVATARS[isAvatarKey(avatar) ? avatar : DEFAULT_AVATAR]
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <circle cx="32" cy="32" r="32" fill="#34343a" />
      <g stroke="#0b0b0c" strokeWidth="1.5" strokeLinejoin="round">
        {/* casco e queixo */}
        <path d="M8 40C8 22 19 10 35 10c13 0 22 10 22 23v10H15a7 7 0 0 1-7-3z" fill={a.shell} />
        <path d="M15 46h42v2a6 6 0 0 1-6 6H22a7 7 0 0 1-7-7z" fill={a.shell} />
      </g>
      {/* faixa */}
      <path d="M11 31C18 19 30 14 44 17l-2 6C31 21 22 25 16 34z" fill={a.stripe} />
      {/* viseira */}
      <path d="M33 28h20a4 4 0 0 1 4 4v6H33a5 5 0 0 1 0-10z" fill={a.visor} stroke="#0b0b0c" strokeWidth="1.5" />
      {/* respiro */}
      <circle cx="18" cy="41" r="2.2" fill="#0b0b0c" opacity=".5" />
    </svg>
  )
}
