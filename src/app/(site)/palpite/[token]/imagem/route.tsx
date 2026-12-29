import { ImageResponse } from 'next/og'
import { cloneElement } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import { POOL_HOOK } from '@/lib/pool/score'
import { getSharedPick } from '@/lib/pool/shared-pick'

// O cartão do palpite: é a prévia do link no X e no WhatsApp, e a imagem do botão "Baixar imagem".
// Fica num endereço próprio (e não em opengraph-image.tsx) para o botão saber onde ela está.
// ImageResponse só entende flexbox e estilos simples.
const muted = '#a7a7ac'
const label = { display: 'flex', fontSize: 24, color: muted } as const

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const shared = await getSharedPick((await params).token)
  if (!shared) return new Response('Não encontrado', { status: 404 })

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0b0b0c', color: '#f5f5ee', borderTop: '16px solid #d91720', padding: '36px 64px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {cloneElement(HelmetAvatar({ avatar: shared.avatar, className: '' }), { width: 124, height: 124 })}
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 28 }}>
            <div style={{ display: 'flex', fontSize: 52, lineHeight: 1.15 }}>{shared.name}</div>
            <div style={{ display: 'flex', fontSize: 28, marginTop: 4, color: muted }}>{`Meu palpite · ${shared.race.name}`}</div>
          </div>
        </div>
        <div style={{ display: 'flex' }}>
          {shared.podium.map((name, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', width: 344, marginRight: i < 2 ? 20 : 0, padding: '14px 24px 18px', borderRadius: 16, background: '#17171b' }}>
              <div style={label}>{`${i + 1}º lugar`}</div>
              <div style={{ display: 'flex', fontSize: 46, lineHeight: 1.15 }}>{name}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 364, paddingLeft: 24 }}>
            <div style={label}>Larga em 1º</div>
            <div style={{ display: 'flex', fontSize: 38 }}>{shared.pole}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', paddingLeft: 24 }}>
            <div style={label}>Tamanho da crise</div>
            <div style={{ display: 'flex', fontSize: 38 }}>{shared.ferraris.join(' · ')}</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26 }}>
          <div style={{ display: 'flex' }}>{POOL_HOOK}</div>
          <div style={{ display: 'flex', color: muted }}>crisenaferrari.com.br/bolao</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } },
  )
}
