import { ImageResponse } from 'next/og'
import { formatGap, formatLap, parseDuel, sectorsOf } from '@/lib/telemetry/duel'
import { getDuel, timed } from '@/lib/telemetry/queries'

// O cartão do duelo: a prévia do link no X e no WhatsApp, e o botão "Baixar imagem".
// ImageResponse só entende flexbox e estilos simples.
export const revalidate = 86400
export const generateStaticParams = () => []

const muted = '#a7a7ac'
const colors = { a: '#ef1b24', b: '#f5f5ee' }
const W = 1072
const H = 210

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; duelo: string }> }) {
  const { slug, duelo } = await params
  const pair = parseDuel(duelo)
  const duel = pair && (await getDuel(slug, ...pair))
  if (!duel?.a || !duel.b) return new Response('Não encontrado', { status: 404 })
  const { race, a, b } = duel
  const names = { a: a.driver.lastName, b: b.driver.lastName }
  const path = (speed: number[]) => speed.map((v, i) => `${i ? 'L' : 'M'}${((i / (speed.length - 1)) * W).toFixed(1)} ${(H - (v / 360) * H).toFixed(1)}`).join('')

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0b0b0c', color: '#f5f5ee', borderTop: '16px solid #d91720', padding: '30px 64px 34px' }}>
        <div style={{ display: 'flex', fontSize: 26, color: muted }}>{`Raio-X da volta · ${race.name} ${race.season}`}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {([['a', a], ['b', b]] as const).map(([key, lap]) => (
            <div key={key} style={{ display: 'flex', flexDirection: 'column', width: 520, paddingLeft: 20, borderLeft: `8px solid ${colors[key]}` }}>
              <div style={{ display: 'flex', fontSize: 34, color: muted }}>{names[key]}</div>
              <div style={{ display: 'flex', fontSize: 62, lineHeight: 1.1 }}>{formatLap(lap.lapTime)}</div>
            </div>
          ))}
        </div>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none">
          {a.trace && b.trace && <path d={path(b.trace.speed)} stroke={colors.b} strokeWidth="3" strokeDasharray="7 5" />}
          {a.trace && b.trace && <path d={path(a.trace.speed)} stroke={colors.a} strokeWidth="3" />}
        </svg>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {sectorsOf(timed(a), timed(b)).map((s) => (
            <div key={s.number} style={{ display: 'flex', flexDirection: 'column', width: 344, padding: '10px 20px 12px', borderRadius: 14, background: '#17171b' }}>
              <div style={{ display: 'flex', fontSize: 22, color: muted }}>{`Setor ${s.number}`}</div>
              <div style={{ display: 'flex', fontSize: 30 }}>{s.winner ? `${names[s.winner]} −${formatGap(s.gap)}` : 'Empate'}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: muted }}>
          <div style={{ display: 'flex' }}>crisenaferrari.com.br/telemetria</div>
          <div style={{ display: 'flex' }}>Dados: OpenF1 (CC BY-NC-SA 4.0)</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
