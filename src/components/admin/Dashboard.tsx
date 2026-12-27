import Link from 'next/link'
import type { ServerProps } from 'payload'
import { getDashboardStats } from '@/lib/admin/stats'
import { DriversSection, PoolSection, SinceSection, TeamsSection, WecSection } from './DashboardSections'
import s from './Dashboard.module.css'

// Painel interno: aparece no topo de /admin (admin.components.beforeDashboard no payload.config).
// É um Server Component: as consultas rodam no servidor a cada visita ao painel,
// então os números estão sempre atualizados e nada disso vai para o site público.

const fmtDate = (d: string | null | undefined, withTime = false) =>
  d
    ? new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
        timeZone: 'America/Sao_Paulo',
      }).format(new Date(d))
    : '—'

const shortDate = (d: string) => {
  const [, m, day] = d.split('-')
  return `${day}/${m}`
}

const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)

function Stat({ label, value, note }: { label: string; value: string | number; note?: string }) {
  // Texto (ex.: nome do GP) fica menor que número, para caber no cartão.
  const isText = typeof value === 'string' && !/^[\d%.,]+$/.test(value)
  return (
    <div className={s.stat}>
      <span className={s.label}>{label}</span>
      <strong className={`${s.value} ${isText ? s.valueText : ''}`}>{value}</strong>
      {note && <span className={s.note}>{note}</span>}
    </div>
  )
}

export async function Dashboard({ payload, user }: ServerProps) {
  const st = await getDashboardStats(payload)
  const firstName = String((user as { name?: string } | undefined)?.name ?? '').split(' ')[0]
  const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date())
  const maxWeek = Math.max(1, ...st.weeks.map((w) => w.count))

  return (
    <section className={s.root} aria-label="Visão geral">
      <header className={s.head}>
        <div>
          <span className={s.eyebrow}>
            <span className={s.pulse} aria-hidden /> {today}
          </span>
          <h2 className={s.title}>{firstName ? `Forza, ${firstName}!` : 'Visão geral'}</h2>
          <p className={s.sub}>Como estão a comunidade, o blog e os dados da F1 agora.</p>
        </div>
        <div className={s.actions}>
          <Link className={`${s.btn} ${s.primary}`} href="/admin/collections/posts/create">＋ Novo post</Link>
          <a className={s.btn} href="https://vercel.com/dark-dev3/crisenaferrari/analytics" target="_blank" rel="noreferrer">
            Visitas na Vercel ↗
          </a>
        </div>
      </header>

      <h3 className={s.section}>Números</h3>

      <div className={s.stats}>
        <Stat label="Torcedores" value={st.fans.total} note={`+${st.fans.new7} em 7 dias · +${st.fans.new30} em 30`} />
        <Stat label="Ativos em 7 dias" value={st.auth.active7} note={`de ${st.auth.accounts} contas`} />
        <Stat
          label="Escolheram piloto"
          value={`${pct(st.fans.withDriver, st.fans.total)}%`}
          note={`${st.fans.withDriver} de ${st.fans.total}`}
        />
        <Stat
          label="Newsletter"
          value={st.fans.newsletter}
          note={`${pct(st.fans.newsletter, st.fans.total)}% dos torcedores`}
        />
        <Stat label="Posts publicados" value={st.posts.published} note={`${st.posts.drafts} rascunho(s) · ${st.posts.emailed} por e-mail`} />
        <Stat
          label="Próximo GP"
          value={st.f1?.next_name ?? 'Fim de temporada'}
          note={st.f1?.next_start ? fmtDate(st.f1.next_start, true) : undefined}
        />
      </div>

      <DriversSection drivers={st.drivers} unfollowed={st.driversUnfollowed} fans={st.fans} />
      <TeamsSection teams={st.teams} total={st.fans.total} />
      <PoolSection pool={st.pool} />
      <WecSection wec={st.wec} total={st.fans.total} />
      <SinceSection since={st.since} total={st.fans.total} />

      <h3 className={s.section}>Comunidade e blog</h3>
      <div className={s.grid}>
        <div className={s.card}>
          <div className={s.cardHead}>
            <h4 className={s.cardTitle}>Novos torcedores por semana</h4>
            <span className={s.more}>últimas 8 semanas</span>
          </div>
          <div className={s.cols} role="img" aria-label={st.weeks.map((w) => `semana de ${fmtDate(w.week)}: ${w.count}`).join('; ')}>
            {st.weeks.map((w) => (
              <div key={w.week} className={s.col} title={`Semana de ${fmtDate(w.week)}: ${w.count}`}>
                <span className={s.colNum}>{w.count || ''}</span>
                <span className={s.colBar} style={{ height: `${(w.count / maxWeek) * 100}%` }} />
                <span className={s.colLabel}>{shortDate(w.week)}</span>
              </div>
            ))}
          </div>
          <dl className={s.pairs}>
            <div><dt>Usam Google</dt><dd>{st.auth.google}</dd></div>
            <div><dt>Usam e-mail</dt><dd>{st.auth.email}</dd></div>
            <div><dt>Contas sem perfil</dt><dd>{st.auth.withoutProfile}</dd></div>
            <div><dt>Jogam o bolão</dt><dd>{st.pool.players}</dd></div>
            <div><dt>Bloqueados</dt><dd>{st.fans.blocked}</dd></div>
          </dl>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h4 className={s.cardTitle}>Últimos torcedores</h4>
            <Link href="/admin/collections/fans" className={s.more}>Ver todos →</Link>
          </div>
          {st.latestFans.length === 0 ? (
            <p className={s.empty}>Nenhum cadastro ainda.</p>
          ) : (
            <ul className={s.list}>
              {st.latestFans.map((f) => (
                <li key={f.id}>
                  <Link href={`/admin/collections/fans/${f.id}`}>{f.nickname ? `@${f.nickname}` : `Sem nickname (nº ${f.id})`}</Link>
                  <span className={s.muted}>
                    {f.driver ?? 'sem piloto'}
                    {f.newsletter ? ' · newsletter' : ''} · {fmtDate(f.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h4 className={s.cardTitle}>Comentários</h4>
            <Link href="/admin/collections/comments" className={s.more}>Ver todos →</Link>
          </div>
          {st.latestComments.length === 0 ? (
            <p className={s.empty}>Nenhum comentário ainda.</p>
          ) : (
            <ul className={s.list}>
              {st.latestComments.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/collections/comments/${c.id}`}>
                    {c.reports > 0 && `⚠ ${c.reports} denúncia(s): `}
                    {c.body}
                  </Link>
                  <span className={s.muted}>
                    {c.nickname ? `@${c.nickname}` : 'Torcedor'} · {c.post} · {fmtDate(c.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className={s.foot}>
            {st.comments.total} no total · {st.comments.reported} denunciado(s) para olhar · {st.comments.hidden} oculto(s)
          </p>
        </div>

        <div className={s.card}>
          <div className={s.cardHead}>
            <h4 className={s.cardTitle}>Blog</h4>
            <Link href="/admin/collections/posts" className={s.more}>Ver posts →</Link>
          </div>
          <ul className={s.list}>
            {st.latestPosts.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/collections/posts/${p.id}`}>{p.title}</Link>
                <span className={s.muted}>
                  {p.status === 'published' ? `publicado ${fmtDate(p.published_at)}` : 'rascunho'}
                  {p.newsletter_sent_at ? ' · enviado por e-mail' : ''}
                </span>
              </li>
            ))}
          </ul>
          <p className={s.foot}>Robô da F1: últimos resultados em {fmtDate(st.f1?.last_sync, true)}</p>
        </div>
      </div>
    </section>
  )
}
