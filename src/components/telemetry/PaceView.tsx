import Share from '@/components/Share'
import { shareButton } from '@/components/share-button'
import { cornersOf } from '@/lib/telemetry/corners'
import { duelPath, formatLap } from '@/lib/telemetry/duel'
import { cleanLaps, comparePace, crossedFirst, describePace, median, orderChanged, stintsOf, TYRES } from '@/lib/telemetry/pace'
import { racer, type Pace } from '@/lib/telemetry/queries'
import type { Race } from '@/payload-types'
import LapChart from './LapChart'
import PaceChart from './PaceChart'
import TelemetryShell from './TelemetryShell'

const h2 = 'font-display text-3xl font-semibold text-c1'

const finish = (p: Pace) => (p.status === 'dnf' ? 'Abandonou' : p.status === 'dsq' ? 'Desclassificado' : p.position ? `Chegou em ${p.position}º` : 'Sem posição')

// A corrida dos dois, volta a volta. Usada em /telemetria/<gp>/<duelo>/corrida.
export default function PaceView({ race, paces, a, b }: { race: Race; paces: Pace[]; a: Pace; b: Pace }) {
  const names = { a: a.driver.lastName, b: b.driver.lastName }
  const path = duelPath(race.slug, a.driver.slug, b.driver.slug, 'corrida')
  const text = describePace(racer(a), racer(b))
  const pace = comparePace(a.laps, b.laps)
  const drawable = cleanLaps(a.laps).length > 0 && cleanLaps(b.laps).length > 0

  return (
    <TelemetryShell
      view="corrida"
      title="Ritmo de corrida"
      intro="Todas as voltas de dois pilotos na corrida: quem andou mais rápido, com qual pneu e quem estava na frente."
      race={race}
      entries={paces}
      a={a}
      b={b}
    >
      <section aria-labelledby="resumo" className="mt-10">
        <h2 id="resumo" className="font-sans text-sm text-c5">
          {names.a} × {names.b} · {race.name} {race.season}
        </h2>
        <p className="mt-2 max-w-4xl font-display text-4xl leading-tight font-semibold text-balance text-c1 max-md:text-2xl">{text}</p>

        <dl className="mt-6 grid grid-cols-2 gap-3 font-sans">
          {[a, b].map((p, i) => {
            const usual = median(cleanLaps(p.laps).map((l) => l.t!))
            return (
              <div key={p.id} className={`rounded-xl border bg-b2 p-4 ${i ? 'border-dashed border-c5' : 'border-P4'}`}>
                <dt className="text-sm text-c5">
                  <span className="text-c1">{p.driver.lastName}</span> · volta típica
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-c1 max-md:text-xl">{usual ? formatLap(Math.round(usual)) : '—'}</dd>
                <dd className="mt-1 text-sm text-c5">{finish(p)}</dd>
              </div>
            )
          })}
        </dl>
        {pace && (
          <p className="mt-3 max-w-2xl font-sans text-sm text-c5">
            Comparamos {pace.laps} voltas, uma contra a outra. Ficam de fora a largada, as paradas, o safety car e as voltas com algum problema.
          </p>
        )}
      </section>

      {drawable && (
        <section aria-labelledby="voltas" className="mt-12">
          <h2 id="voltas" className={h2}>Volta a volta</h2>
          <div className="mt-4">
            <PaceChart key={path} a={{ name: names.a, laps: a.laps }} b={{ name: names.b, laps: b.laps }} />
          </div>
          {orderChanged(racer(a), racer(b)) && (
            <p className="mt-4 max-w-2xl font-sans text-sm text-c5">
              {names[crossedFirst(a.laps, b.laps)!]} cruzou a linha de chegada primeiro, mas a ordem mudou no resultado oficial. É o que acontece quando
              alguém recebe uma punição de tempo.
            </p>
          )}
        </section>
      )}

      <section aria-labelledby="pneus" className="mt-12">
        <h2 id="pneus" className={h2}>O ritmo com cada pneu</h2>
        <p className="mt-1 max-w-2xl font-sans text-sm text-c5">
          O carro fica mais leve ao gastar combustível, então é normal o tempo cair no fim da corrida, mesmo com pneu mais lento.
        </p>
        <div className="mt-4 grid gap-3 font-sans md:grid-cols-2">
          {[a, b].map((p, i) => (
            <div key={p.id} className={`rounded-xl border bg-b2 p-4 ${i ? 'border-dashed border-c5' : 'border-P4'}`}>
              <h3 className="font-medium text-c1">{p.driver.lastName}</h3>
              <ol className="mt-2 divide-y divide-b4 text-sm">
                {stintsOf(p.laps).map((s) => (
                  <li key={s.from} className="flex items-center gap-3 py-2">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: s.tyre ? TYRES[s.tyre].color : 'var(--color-b4)' }} aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block text-c1">
                        {s.tyre ? TYRES[s.tyre].name : 'Pneu não informado'}
                        {s.age ? <span className="text-c5"> · usado</span> : null}
                      </span>
                      <span className="block text-c5">{s.from === s.to ? `Volta ${s.from}` : `Voltas ${s.from} a ${s.to}`}</span>
                    </span>
                    <span className="font-mono text-c1">{s.pace ? formatLap(s.pace) : <span className="font-sans text-c5">poucas voltas</span>}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {a.trace && b.trace && a.bestLap && b.bestLap && (
        <section aria-labelledby="mais-rapida" className="mt-12">
          <h2 id="mais-rapida" className={h2}>A volta mais rápida de cada um</h2>
          <p className="mt-1 max-w-2xl font-sans text-sm text-c5">
            {names.a}: {formatLap(a.bestLap)}, na volta {a.bestLapNumber}. {names.b}: {formatLap(b.bestLap)}, na volta {b.bestLapNumber}. Pneus e combustível
            podiam ser diferentes.
          </p>
          <div className="mt-4">
            <LapChart key={path} a={{ name: names.a, trace: a.trace }} b={{ name: names.b, trace: b.trace }} corners={cornersOf(race.circuitName)} />
          </div>
        </section>
      )}

      <section aria-labelledby="como-ler" className="mt-12 rounded-2xl border border-b4 bg-b2 p-6 font-sans max-md:p-4">
        <h2 id="como-ler" className={h2}>Como ler o volta a volta</h2>
        <ul className="mt-4 grid gap-5 text-sm leading-relaxed text-c5 md:grid-cols-2">
          <li>
            <strong className="block font-medium text-c1">Linha mais embaixo</strong>Volta mais rápida. Quem passa a corrida com a linha mais baixa teve o melhor ritmo.
          </li>
          <li>
            <strong className="block font-medium text-c1">Linha subindo aos poucos</strong>O pneu está se desgastando, e cada volta sai mais lenta que a anterior.
          </li>
          <li>
            <strong className="block font-medium text-c1">Degrau para baixo depois de um buraco</strong>O buraco é a parada nos boxes. O degrau é o ganho do pneu novo.
          </li>
          <li>
            <strong className="block font-medium text-c1">Salto na distância</strong>Um dos dois parou, e o outro abriu. Quando os dois já pararam, a linha mostra quem ganhou com isso.
          </li>
        </ul>
      </section>

      <section aria-labelledby="compartilhar" className="mt-12">
        <h2 id="compartilhar" className={h2}>Leve para a resenha</h2>
        <Share title={`${names.a} × ${names.b}, ${race.name}: ${text}`} url={`https://crisenaferrari.com.br${path}`} label="Compartilhar o duelo" className="mt-4">
          <a href={`${path}/imagem`} download={`ritmo-${a.driver.slug}-x-${b.driver.slug}.png`} className={shareButton}>
            Baixar imagem
          </a>
        </Share>
      </section>
    </TelemetryShell>
  )
}
