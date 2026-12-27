import type { DashboardStats } from '@/lib/admin/stats'
import { MAX_DRIVERS } from '@/lib/fan-limits'
import { MIN_PICKS } from '@/lib/pool/popular'
import s from './Dashboard.module.css'

// Seções do dashboard sobre o que a comunidade acompanha: pilotos da F1,
// carros do WEC e há quanto tempo. Só exibição: os números vêm de lib/admin/stats.ts.

const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)
const people = (n: number) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`

export function DriversSection({
  drivers,
  unfollowed,
  fans,
}: {
  drivers: DashboardStats['drivers']
  unfollowed: string[]
  fans: DashboardStats['fans']
}) {
  const max = Math.max(1, ...drivers.map((d) => d.count))
  return (
    <>
      <h3 className={s.section}>Pilotos mais acompanhados</h3>
      <div className={`${s.card} ${s.block}`}>
        <div className={s.cardHead}>
          <h4 className={s.cardTitle}>
            {fans.withDriver} de {fans.total} torcedores escolheram piloto
          </h4>
          <span className={s.legend}>
            <span><i className={s.keyMain} aria-hidden /> Principal</span>
            <span><i className={s.keyOther} aria-hidden /> Também acompanha</span>
          </span>
        </div>
        {drivers.length === 0 ? (
          <p className={s.empty}>Ninguém escolheu piloto ainda.</p>
        ) : (
          <ol className={s.drivers}>
            {drivers.map((d) => (
              <li
                key={d.slug}
                className={s.driverRow}
                title={`${d.name}${d.team ? ` (${d.team})` : ''}: ${d.main} como principal, ${d.count - d.main} também acompanha(m)`}
              >
                <span className={s.rankName}>
                  <span className={s.dot} style={{ background: d.color }} aria-hidden />
                  {d.name}
                </span>
                <span className={s.split} aria-hidden>
                  {d.main > 0 && <span className={s.bar} style={{ width: `${(d.main / max) * 100}%` }} />}
                  {d.count > d.main && (
                    <span className={`${s.bar} ${s.barOther}`} style={{ width: `${((d.count - d.main) / max) * 100}%` }} />
                  )}
                </span>
                <span className={s.num}>{d.count}</span>
                <span className={s.pct}>{pct(d.count, fans.total)}%</span>
              </li>
            ))}
          </ol>
        )}
        <p className={s.foot}>
          Cada torcedor pode acompanhar até {MAX_DRIVERS} pilotos, então as porcentagens somam mais de 100%.
          {unfollowed.length > 0 && ` Ninguém acompanha ainda: ${unfollowed.join(', ')}.`}
        </p>
      </div>
    </>
  )
}

// A torcida de cada um: a equipe escolhida em Minha conta ou, sem escolha, a do piloto principal.
export function TeamsSection({ teams, total }: { teams: DashboardStats['teams']; total: number }) {
  const followed = teams.filter((t) => t.count > 0)
  const empty = teams.filter((t) => t.count === 0)
  const max = Math.max(1, ...teams.map((t) => t.count))
  return (
    <>
      <h3 className={s.section}>Torcida por equipe</h3>
      <div className={`${s.card} ${s.block}`}>
        <div className={s.cardHead}>
          <h4 className={s.cardTitle}>
            {followed.reduce((sum, t) => sum + t.count, 0)} de {total} torcedores têm equipe
          </h4>
          <span className={s.legend}>
            <span><i className={s.keyMain} aria-hidden /> Escolheu a equipe</span>
            <span><i className={s.keyOther} aria-hidden /> Vem do piloto principal</span>
          </span>
        </div>
        {followed.length === 0 ? (
          <p className={s.empty}>Ninguém tem equipe ainda.</p>
        ) : (
          <ol className={s.drivers}>
            {followed.map((t) => (
              <li key={t.slug} className={s.driverRow} title={`${t.name}: ${t.chosen} escolheu(ram) a equipe, ${t.count - t.chosen} pelo piloto principal`}>
                <span className={s.rankName}>
                  <span className={s.dot} style={{ background: t.color }} aria-hidden />
                  {t.name}
                </span>
                <span className={s.split} aria-hidden>
                  {t.chosen > 0 && <span className={s.bar} style={{ width: `${(t.chosen / max) * 100}%` }} />}
                  {t.count > t.chosen && (
                    <span className={`${s.bar} ${s.barOther}`} style={{ width: `${((t.count - t.chosen) / max) * 100}%` }} />
                  )}
                </span>
                <span className={s.num}>{t.count}</span>
                <span className={s.pct}>{pct(t.count, total)}%</span>
              </li>
            ))}
          </ol>
        )}
        <p className={s.foot}>
          É a mesma conta do duelo de torcidas do bolão; bloqueados ficam de fora.
          {empty.length > 0 && ` Sem torcida ainda: ${empty.map((t) => t.name).join(', ')}.`}
        </p>
      </div>
    </>
  )
}

export function PoolSection({ pool }: { pool: DashboardStats['pool'] }) {
  const { open } = pool
  return (
    <>
      <h3 className={s.section}>Bolão: palpites mais feitos</h3>
      <div className={`${s.card} ${s.block}`}>
        <div className={s.cardHead}>
          <h4 className={s.cardTitle}>{open ? `${open.race}: ${open.total} ${open.total === 1 ? 'palpite' : 'palpites'}` : 'Nenhum GP aberto agora'}</h4>
          {open?.groups && (
            <span className={s.legend}>
              <span><i className={s.keyMain} aria-hidden /> Vence</span>
              <span><i className={s.keyOther} aria-hidden /> 2º ou 3º</span>
            </span>
          )}
        </div>
        {open?.groups ? (
          <div className={s.picks}>
            {open.groups.map((g) => (
              <div key={g.title}>
                <h5 className={s.pickTitle}>{g.title}</h5>
                {g.total < open.total && <span className={s.note}>Entre os {g.total} palpites que já dizem o nome.</span>}
                <ol className={s.pickList}>
                  {g.choices.map((c) => {
                    const wins = g.kind === 'podium' ? c.wins : c.count
                    return (
                      <li
                        key={c.id}
                        className={s.pickRow}
                        title={`${c.label}: ${people(c.count)}${g.kind === 'podium' ? `, ${c.wins} como vencedor` : ''}`}
                      >
                        <span className={s.rankName}>
                          {c.color && <span className={s.dot} style={{ background: c.color }} aria-hidden />}
                          {c.label}
                        </span>
                        <span className={s.split} aria-hidden>
                          {wins > 0 && <span className={s.bar} style={{ width: `${(wins / g.total) * 100}%` }} />}
                          {c.count > wins && (
                            <span className={`${s.bar} ${s.barOther}`} style={{ width: `${((c.count - wins) / g.total) * 100}%` }} />
                          )}
                        </span>
                        <span className={s.num}>{c.count}</span>
                        <span className={s.pct}>{c.percent}%</span>
                      </li>
                    )
                  })}
                </ol>
                {g.hidden > 0 && <span className={s.note}>e mais {g.hidden} fora do top 5</span>}
              </div>
            ))}
          </div>
        ) : (
          open && <p className={s.empty}>O gráfico aparece a partir de {MIN_PICKS} palpites: os ADMs também jogam, então ninguém espia.</p>
        )}
        <p className={s.foot}>
          Em todos os GPs: {pool.picks} palpite(s) de {people(pool.players)}.
        </p>
      </div>
    </>
  )
}

export function WecSection({ wec, total }: { wec: DashboardStats['wec']; total: number }) {
  const following = total - wec.without
  const max = Math.max(1, ...wec.cars.map((c) => c.count))
  return (
    <>
      <h3 className={s.section}>WEC</h3>
      <div className={`${s.grid} ${s.block}`}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h4 className={s.cardTitle}>Quem acompanha o WEC</h4>
            <span className={s.more}>{people(total)}</span>
          </div>
          <div className={s.duo}>
            <div>
              <strong className={s.value}>{following}</strong>
              <span className={s.note}>acompanham ({pct(following, total)}%)</span>
            </div>
            <div>
              <strong className={s.value}>{wec.without}</strong>
              <span className={s.note}>não acompanham ({pct(wec.without, total)}%)</span>
            </div>
          </div>
          <div className={`${s.split} ${s.splitBig}`} aria-hidden>
            {following > 0 && <span className={s.bar} style={{ flex: following }} />}
            {wec.without > 0 && <span className={`${s.bar} ${s.barOther}`} style={{ flex: wec.without }} />}
          </div>
          <p className={s.foot}>“Não acompanham” são os perfis sem carro do WEC escolhido.</p>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h4 className={s.cardTitle}>Carros mais escolhidos</h4>
            <span className={s.more}>{following} escolha(s)</span>
          </div>
          <ol className={s.rank}>
            {wec.cars.map((c) => (
              <li key={c.car} className={s.carRow}>
                <span className={s.carNum}>#{c.car}</span>
                <span className={s.track} aria-hidden>
                  <span className={s.bar} style={{ width: `${(c.count / max) * 100}%` }} />
                </span>
                <span className={s.num}>{c.count}</span>
                <span className={s.pct}>{pct(c.count, following)}%</span>
              </li>
            ))}
          </ol>
          <p className={s.foot}>Porcentagem entre quem escolheu carro.</p>
        </div>
      </div>
    </>
  )
}

export function SinceSection({ since, total }: { since: DashboardStats['since']; total: number }) {
  const { years, unknown } = since
  const max = Math.max(1, ...years.map((y) => y.count))
  const top = years.filter((y) => y.count === max).map((y) => y.year)

  // Mesmos dados somados por década: resumo fácil de ler no celular, onde não há
  // espaço para o número em cima de cada barra.
  const decades = new Map<number, number>()
  for (const y of years) {
    const decade = Math.floor(y.year / 10) * 10
    decades.set(decade, (decades.get(decade) ?? 0) + y.count)
  }

  return (
    <>
      <h3 className={s.section}>Desde quando acompanham a F1</h3>
      <div className={`${s.card} ${s.block}`}>
        <div className={s.cardHead}>
          <h4 className={s.cardTitle}>Ano em que cada um começou</h4>
          <span className={s.more}>
            {total - unknown} responderam · {unknown} não
          </span>
        </div>
        {years.length === 0 ? (
          <p className={s.empty}>Ninguém informou o ano ainda.</p>
        ) : (
          <>
            <div
              className={s.years}
              role="img"
              aria-label={years.filter((y) => y.count).map((y) => `${y.year}: ${y.count}`).join('; ')}
            >
              {years.map((y) => (
                <div key={y.year} className={s.year} title={`${y.year}: ${people(y.count)}`}>
                  <span className={s.yearNum}>{y.count || ''}</span>
                  <span className={s.yearBar} style={{ height: `${(y.count / max) * 100}%` }} />
                  {/* Só de 5 em 5 anos, para os rótulos não se atropelarem. */}
                  <span className={s.yearLabel}>{y.year % 5 === 0 && <span>{y.year}</span>}</span>
                </div>
              ))}
            </div>
            <dl className={s.decades}>
              {[...decades].map(([decade, count]) => (
                <div key={decade}>
                  <dt>Anos {decade < 2000 ? String(decade).slice(2) : decade}</dt>
                  <dd>{count}</dd>
                </div>
              ))}
            </dl>
            <p className={s.foot}>
              {top.length === 1 ? 'Ano mais citado' : 'Anos mais citados'}: {top.join(', ')} ({people(max)}
              {top.length > 1 && ' em cada'}).
            </p>
          </>
        )}
      </div>
    </>
  )
}
