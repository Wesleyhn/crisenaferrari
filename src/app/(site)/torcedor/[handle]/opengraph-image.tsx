import { ImageResponse } from 'next/og'
import { cloneElement } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import { buildFanProfile, getPublicFan } from '@/lib/fan-profile'
import { primaOraLabel } from '@/lib/prima-ora'

// A imagem que aparece quando o link é colado no WhatsApp, Instagram, X...
// ImageResponse desenha um PNG a partir de JSX. Só entende flexbox e estilos simples:
// nada de Tailwind aqui, por isso as cores vão escritas à mão.
export const alt = 'Perfil de torcedor no Crise na Ferrari'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-dynamic'

const colors = { bg: '#0b0b0c', text: '#f5f5ee', muted: '#a7a7ac', red: '#d91720', gold: '#ffe45c' }

// A foto vem de outro site. Se ele demorar ou falhar, o cartão sai sem foto em vez de quebrar.
async function loadPhoto(url: string | null | undefined) {
  if (!url) return null
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) })
    const type = res.headers.get('content-type') ?? ''
    if (!res.ok || !/^image\/(png|jpeg)/.test(type)) return null
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`
  } catch {
    return null
  }
}

export default async function FanImage({ params }: { params: Promise<{ handle: string }> }) {
  const fan = await getPublicFan((await params).handle)
  if (!fan) return new Response('Não encontrado', { status: 404 })

  const me = await buildFanProfile(fan)
  const photo = await loadPhoto(me.driver?.headshotUrl)
  // Nickname comprido encolhe para caber ao lado da foto.
  const name = `@${me.nickname}`
  const nameSize = Math.min(72, Math.floor((photo ? 510 : 900) / (name.length * 0.62)))
  const facts = [
    me.driver && { label: 'Piloto', value: `${me.driver.firstName} ${me.driver.lastName}` },
    me.otherDrivers.length > 0 && { label: 'Também acompanha', value: me.otherDrivers.map((o) => o.name).join(', ') },
    me.wecCar && { label: 'WEC', value: `Ferrari #${me.wecCar.number}` },
  ].filter((f): f is { label: string; value: string } => Boolean(f))

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: colors.bg, color: colors.text, borderTop: `16px solid ${colors.red}` }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: photo ? 760 : 1200, padding: '48px 0 48px 64px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', marginRight: 32 }}>
              {/* O tamanho vem do Tailwind no site; aqui precisa ir no próprio SVG. */}
              {cloneElement(HelmetAvatar({ avatar: me.avatar, className: '' }), { width: 140, height: 140 })}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', width: photo ? 510 : 900 }}>
              <div style={{ display: 'flex', fontSize: nameSize, lineHeight: 1.1, wordBreak: 'break-all' }}>{name}</div>
              {/* Numa linha só: com o perfil completo, cada linha a mais empurra o rodapé. */}
              <div style={{ display: 'flex', marginTop: 10, fontSize: 30, color: colors.muted }}>
                {me.founderNumber ? <div style={{ display: 'flex', marginRight: 20, color: colors.gold }}>{primaOraLabel(me.founderNumber)}</div> : null}
                {me.fanSince ? <div style={{ display: 'flex' }}>{me.founderNumber ? `F1 desde ${me.fanSince}` : `Acompanha a F1 desde ${me.fanSince}`}</div> : null}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {facts.map((f) => (
              <div key={f.label} style={{ display: 'flex', flexDirection: 'column', marginTop: 16 }}>
                <div style={{ display: 'flex', fontSize: 22, color: colors.muted }}>{f.label}</div>
                <div style={{ display: 'flex', fontSize: 34 }}>{f.value}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: colors.muted }}>Crise na Ferrari · crisenaferrari.com.br</div>
        </div>
        {photo ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', width: 440, backgroundImage: `linear-gradient(200deg, ${me.driver?.color}88, ${colors.bg})` }}>
            <img src={photo} alt="" width={440} height={440} style={{ objectFit: 'contain' }} />
          </div>
        ) : null}
      </div>
    ),
    { ...size, headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } },
  )
}
