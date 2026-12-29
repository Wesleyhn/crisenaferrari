import { ImageResponse } from 'next/og'
import { cloneElement } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import { DEFAULT_AVATAR } from '@/lib/avatars'
import { findLeague } from '@/lib/leagues/db'
import { payload } from '@/lib/payload'
import { POOL_HOOK } from '@/lib/pool/score'

// A prévia do convite no WhatsApp e no X. Só o nome da liga: quem está nela não aparece aqui.
export const alt = 'Convite para uma liga do bolão do Crise na Ferrari'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-dynamic'

export default async function LeagueImage({ params }: { params: Promise<{ code: string }> }) {
  const league = await findLeague(await payload(), (await params).code)
  const name = league?.name ?? 'Bolão da F1'

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', background: '#0b0b0c', color: '#f5f5ee', borderTop: '16px solid #d91720', padding: '0 64px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 660, marginRight: 52 }}>
          <div style={{ display: 'flex', fontSize: 28, color: '#a7a7ac' }}>Convite para a liga</div>
          <div style={{ display: 'flex', fontSize: name.length > 18 ? 68 : 88, lineHeight: 1.1, marginTop: 12, wordBreak: 'break-word' }}>{name}</div>
          <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.3, marginTop: 28 }}>{POOL_HOOK}</div>
          <div style={{ display: 'flex', fontSize: 26, marginTop: 36, color: '#a7a7ac' }}>Bolão da F1 · crisenaferrari.com.br</div>
        </div>
        {cloneElement(HelmetAvatar({ avatar: DEFAULT_AVATAR, className: '' }), { width: 360, height: 360 })}
      </div>
    ),
    { ...size, headers: { 'Cache-Control': 'public, max-age=0, s-maxage=3600' } },
  )
}
