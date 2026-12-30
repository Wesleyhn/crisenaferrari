import { ImageResponse } from 'next/og'
import { parseDuel } from '@/lib/telemetry/duel'
import { cleanLaps, describePace, stintsOf, TYRES, type PaceLap } from '@/lib/telemetry/pace'
import { getPaceDuel, racer } from '@/lib/telemetry/queries'

// O cartão do ritmo de corrida: prévia do link e botão "Baixar imagem".
export const revalidate = 86400
export const generateStaticParams = () => []

const muted = '#a7a7ac'
const colors = { a: '#ef1b24', b: '#f5f5ee' }
const NAMES = 210 // a coluna dos nomes; o gráfico e as barras de pneu começam depois dela, alinhados
const W = 1072 - NAMES
const H = 200

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; duelo: string }> }) {
  const { slug, duelo } = await params
  const pair = parseDuel(duelo)
  const duel = pair && (await getPaceDuel(slug, ...pair))
  if (!duel?.a || !duel.b) return new Response('Não encontrado', { status: 404 })
  const { race, a, b } = duel
  const clean = { a: cleanLaps(a.laps), b: cleanLaps(b.laps) }
  const times = [...clean.a, ...clean.b].map((l) => l.t!)
  const [low, high] = [Math.min(...times) - 200, Math.max(...times) + 200]
  const total = Math.max(a.laps.at(-1)!.n, b.laps.at(-1)!.n)
  const path = (laps: PaceLap[]) =>
    laps.map((l, i) => `${laps[i - 1]?.n === l.n - 1 ? 'L' : 'M'}${(((l.n - 0.5) / total) * W).toFixed(1)} ${(((high - l.t!) / (high - low)) * H).toFixed(1)}`).join('')

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0b0b0c', color: '#f5f5ee', borderTop: '16px solid #d91720', padding: '28px 64px 32px' }}>
        <div style={{ display: 'flex', fontSize: 26, color: muted }}>{`Ritmo de corrida · ${race.name} ${race.season}`}</div>
        <div style={{ display: 'flex', fontSize: 40, lineHeight: 1.2 }}>{describePace(racer(a), racer(b))}</div>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none" style={{ marginLeft: NAMES }}>
          {clean.b.length > 1 && <path d={path(clean.b)} stroke={colors.b} strokeWidth="3" strokeDasharray="7 5" />}
          {clean.a.length > 1 && <path d={path(clean.a)} stroke={colors.a} strokeWidth="3" />}
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {([['a', a], ['b', b]] as const).map(([key, p]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', height: 38 }}>
              <div style={{ display: 'flex', width: NAMES, fontSize: 26, paddingLeft: 14, borderLeft: `8px solid ${colors[key]}` }}>{p.driver.lastName}</div>
              <div style={{ display: 'flex', position: 'relative', width: W, height: 26 }}>
                {stintsOf(p.laps).map((s) => (
                  <div
                    key={s.from}
                    style={{ position: 'absolute', top: 0, left: ((s.from - 1) / total) * W, width: ((s.to - s.from + 1) / total) * W - 3, height: 26, borderRadius: 4, background: s.tyre ? TYRES[s.tyre].color : '#303034', color: '#0b0b0c', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    {s.to - s.from >= 3 ? (s.tyre ?? '') : ''}
                  </div>
                ))}
              </div>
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
