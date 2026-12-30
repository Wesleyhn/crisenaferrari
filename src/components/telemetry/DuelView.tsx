import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import Share from '@/components/Share'
import { shareButton } from '@/components/share-button'
import { countryFlag } from '@/lib/f1/format'
import { cornersOf } from '@/lib/telemetry/corners'
import { describeDuel, duelPath, formatGap, formatLap, sectorsOf } from '@/lib/telemetry/duel'
import { getTelemetryRaces, timed, type Lap } from '@/lib/telemetry/queries'
import type { Race } from '@/payload-types'
import DuelPicker from './DuelPicker'
import LapChart from './LapChart'

const h2 = 'font-display text-3xl font-semibold text-c1'

// A comparação inteira. Usada em /telemetria (o duelo do momento) e em /telemetria/<gp>/<duelo>.
export default async function DuelView({ race, laps, a, b }: { race: Race; laps: Lap[]; a: Lap; b: Lap }) {
  const races = await getTelemetryRaces()
  const sectors = sectorsOf(timed(a), timed(b))
  const names = { a: a.driver.lastName, b: b.driver.lastName }
  const path = duelPath(race.slug, a.driver.slug, b.driver.slug)
  const url = `https://crisenaferrari.com.br${path}`
  const samePhase = a.phase === b.phase

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow="Telemetria" title="Raio-X da volta">
          <p className="max-w-2xl">A volta mais rápida de dois pilotos na classificação, lado a lado, para ver onde um ganhou do outro.</p>
        </PageIntro>

        <DuelPicker
          race={race.slug}
          a={a.driver.slug}
          b={b.driver.slug}
          races={races.map((r) => ({ value: r.slug, label: `${countryFlag(r.country)} ${r.name} ${r.season}` }))}
          drivers={laps.map((l) => ({ value: l.driver.slug, label: `${l.driver.fullName}${l.position ? ` (${l.position}º)` : ''}` }))}
        />

        <section aria-labelledby="resumo" className="mt-10">
          <h2 id="resumo" className="font-sans text-sm text-c5">
            {names.a} × {names.b} · {race.name} {race.season}
          </h2>
          <p className="mt-2 max-w-4xl font-display text-4xl leading-tight font-semibold text-balance text-c1 max-md:text-2xl">
            {describeDuel(timed(a), timed(b))}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-3 font-sans">
            {[a, b].map((lap, i) => (
              <div key={lap.id} className={`rounded-xl border bg-b2 p-4 ${i ? 'border-dashed border-c5' : 'border-P4'}`}>
                <dt className="text-sm text-c5">
                  <span className="text-c1">{lap.driver.lastName}</span>
                  {lap.phase ? ` · Q${lap.phase}` : ''}
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-c1 max-md:text-xl">{formatLap(lap.lapTime)}</dd>
              </div>
            ))}
          </dl>
          {!samePhase && (
            <p className="mt-3 max-w-2xl font-sans text-sm text-c5">
              As duas voltas são de partes diferentes da classificação. A pista costuma ficar mais rápida ao longo da sessão, o que ajuda quem andou depois.
            </p>
          )}
        </section>

        <section aria-labelledby="setores" className="mt-12">
          <h2 id="setores" className={h2}>Quem ganhou cada setor</h2>
          <p className="mt-1 font-sans text-sm text-c5">A pista é dividida em três partes, cronometradas uma a uma.</p>
          <ol className="mt-4 grid grid-cols-3 gap-3 font-sans max-md:gap-2">
            {sectors.map((s) => (
              <li key={s.number} className={`rounded-xl border bg-b2 p-4 max-md:p-3 ${s.winner === 'a' ? 'border-P4' : s.winner === 'b' ? 'border-dashed border-c5' : 'border-b4'}`}>
                <p className="text-sm text-c5">Setor {s.number}</p>
                <p className="mt-1 text-xl font-medium break-words text-c1 max-md:text-base">{s.winner ? names[s.winner] : 'Empate'}</p>
                <p className="text-sm text-c5 max-md:text-xs">{s.winner ? `${formatGap(s.gap)} mais rápido` : 'Mesmo tempo, até no milésimo'}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="grafico" className="mt-12">
          <h2 id="grafico" className={h2}>Velocidade ao longo da volta</h2>
          <p className="mt-1 font-sans text-sm text-c5">Em km/h, da linha de chegada até ela de novo.</p>
          <div className="mt-4">
            <LapChart
              key={path}
              a={{ name: names.a, trace: a.trace }}
              b={{ name: names.b, trace: b.trace }}
              corners={cornersOf(race.circuitName)}
            />
          </div>
        </section>

        <section aria-labelledby="como-ler" className="mt-12 rounded-2xl border border-b4 bg-b2 p-6 font-sans max-md:p-4">
          <h2 id="como-ler" className={h2}>Como ler este gráfico</h2>
          <ul className="mt-4 grid gap-5 text-sm leading-relaxed text-c5 md:grid-cols-2">
            <li>
              <strong className="block font-medium text-c1">Linha lá em cima</strong>É reta: o carro está no máximo. Quem tem a linha mais alta ali corre mais no fim da reta.
            </li>
            <li>
              <strong className="block font-medium text-c1">Vale</strong>É curva. Quanto mais fundo o vale, mais lenta a curva. Quem fica com o vale mais raso levou mais velocidade.
            </li>
            <li>
              <strong className="block font-medium text-c1">Quem começa a cair antes</strong>Freou antes. Frear mais tarde ganha tempo, desde que o carro ainda faça a curva.
            </li>
            <li>
              <strong className="block font-medium text-c1">Quem volta a 100% primeiro</strong>Acelerou antes na saída da curva. Se vier uma reta depois, essa vantagem cresce até o fim dela.
            </li>
          </ul>
        </section>

        <section aria-labelledby="compartilhar" className="mt-12">
          <h2 id="compartilhar" className={h2}>Leve para a resenha</h2>
          <Share title={`${names.a} × ${names.b}, ${race.name}: ${describeDuel(timed(a), timed(b))}`} url={url} label="Compartilhar o duelo" className="mt-4">
            <a href={`${path}/imagem`} download={`raio-x-${a.driver.slug}-x-${b.driver.slug}.png`} className={shareButton}>
              Baixar imagem
            </a>
          </Share>
        </section>

        <p className="mt-12 max-w-3xl border-t border-b3 pt-6 font-sans text-xs leading-relaxed text-c5">
          Os tempos são os oficiais da classificação. A velocidade é medida cerca de quatro vezes por segundo, e os pontos entre as medições são
          estimados: use o gráfico para comparar o jeito de pilotar, e os setores para contar os milésimos. Dados da{' '}
          <a href="https://openf1.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-c1">
            OpenF1
          </a>
          , adaptados, sob a licença{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer" className="underline hover:text-c1">
            CC BY-NC-SA 4.0
          </a>
          . Este site não é oficial e não tem ligação com a Fórmula 1 nem com as equipes.
        </p>
      </main>
      <Footer />
    </div>
  )
}
