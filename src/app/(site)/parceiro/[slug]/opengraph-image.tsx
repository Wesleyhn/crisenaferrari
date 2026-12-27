import { ImageResponse } from 'next/og'
import { cloneElement } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import { AVATARS } from '@/lib/avatars'
import { findPartner } from '@/lib/partners/claim'
import { payload } from '@/lib/payload'

// A prévia do link do parceiro no X e no WhatsApp. ImageResponse só entende flexbox e estilos simples.
export const alt = 'Capacete exclusivo de parceria no Crise na Ferrari'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-dynamic'

export default async function PartnerImage({ params }: { params: Promise<{ slug: string }> }) {
  const partner = await findPartner(await payload(), (await params).slug)
  if (!partner) return new Response('Não encontrado', { status: 404 })
  const { label, ring } = AVATARS[partner.helmet]

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', background: '#0b0b0c', color: '#f5f5ee', borderTop: `16px solid ${ring}`, padding: '0 64px' }}>
        {cloneElement(HelmetAvatar({ avatar: partner.helmet, className: '' }), { width: 440, height: 440 })}
        <div style={{ display: 'flex', flexDirection: 'column', width: 580, marginLeft: 52 }}>
          <div style={{ display: 'flex', fontSize: 26, color: '#a7a7ac' }}>Capacete exclusivo</div>
          <div style={{ display: 'flex', fontSize: 84, lineHeight: 1.05, marginTop: 8 }}>{label}</div>
          <div style={{ display: 'flex', fontSize: 34, marginTop: 24 }}>{`Para quem vem do ${partner.name}`}</div>
          <div style={{ display: 'flex', fontSize: 26, marginTop: 40, color: '#a7a7ac' }}>crisenaferrari.com.br</div>
        </div>
      </div>
    ),
    { ...size, headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } },
  )
}
