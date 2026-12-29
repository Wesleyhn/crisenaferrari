import { ImageResponse } from 'next/og'
import { cloneElement } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import { AVATARS, DEFAULT_AVATAR, editionForRace } from '@/lib/avatars'
import { formatDayLong } from '@/lib/f1/format'
import { payload } from '@/lib/payload'
import { findOpenRace } from '@/lib/pool/save'
import { POOL_HOOK, closesAt } from '@/lib/pool/score'

// A prévia do link do bolão no X e no WhatsApp: o GP aberto e o capacete que ele dá.
// ImageResponse só entende flexbox e estilos simples.
export const alt = 'Bolão do Crise na Ferrari'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-dynamic'

export default async function PoolImage() {
  const race = await findOpenRace(await payload())
  const edition = race && editionForRace(race.slug)

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', background: '#0b0b0c', color: '#f5f5ee', borderTop: '16px solid #d91720', padding: '0 64px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 660, marginRight: 52 }}>
          <div style={{ display: 'flex', fontSize: 28, color: '#a7a7ac' }}>{race ? `Bolão · ${race.name}` : 'Bolão'}</div>
          <div style={{ display: 'flex', fontSize: 68, lineHeight: 1.1, marginTop: 12 }}>{POOL_HOOK}</div>
          <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.3, marginTop: 24 }}>
            {edition ? `Quem palpitar ganha o capacete ${AVATARS[edition.value].label}.` : 'Ferrarista ou rival, dê o seu palpite.'}
          </div>
          <div style={{ display: 'flex', fontSize: 26, marginTop: 36, color: '#a7a7ac' }}>
            {race ? `Até ${formatDayLong(closesAt(race))} · crisenaferrari.com.br/bolao` : 'crisenaferrari.com.br/bolao'}
          </div>
        </div>
        {cloneElement(HelmetAvatar({ avatar: edition?.value ?? DEFAULT_AVATAR, className: '' }), { width: 360, height: 360 })}
      </div>
    ),
    // A CDN guarda por uma hora: a imagem não precisa ser refeita a cada visita dos robôs.
    { ...size, headers: { 'Cache-Control': 'public, max-age=0, s-maxage=3600' } },
  )
}
