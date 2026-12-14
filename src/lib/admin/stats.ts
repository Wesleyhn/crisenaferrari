import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import { teamColor } from '@/lib/f1/format'

// Números do painel interno. Tudo é calculado DENTRO do banco (count, group by),
// em consultas que rodam em paralelo: o painel não puxa a lista inteira de torcedores.
// Nenhum e-mail sai daqui: o painel mostra totais e apelidos, não dados de contato.

const int = (v: unknown) => Number(v ?? 0)

export async function getDashboardStats(payload: Payload) {
  const db = (payload.db as unknown as PostgresAdapter).drizzle
  const rows = async <T,>(q: ReturnType<typeof sql>) => (await db.execute(q)).rows as T[]

  const [fans, auth, weeks, drivers, latestFans, posts, latestPosts, races] = await Promise.all([
    rows<Record<string, unknown>>(sql`
      select count(*) as total,
        count(*) filter (where created_at > now() - interval '7 days') as new7,
        count(*) filter (where created_at > now() - interval '30 days') as new30,
        count(*) filter (where favorite_driver_id is not null) as with_driver,
        count(*) filter (where newsletter) as newsletter,
        count(*) filter (where blocked) as blocked
      from public.fans`),
    // Supabase Auth: como entram e quem voltou nos últimos 7 dias.
    rows<Record<string, unknown>>(sql`
      select count(*) as accounts,
        count(*) filter (where u.last_sign_in_at > now() - interval '7 days') as active7,
        -- "providers" lista TODOS os jeitos que a conta já usou (uma conta pode ter os dois).
        count(*) filter (where u.raw_app_meta_data->'providers' ? 'google') as google,
        count(*) filter (where u.raw_app_meta_data->'providers' ? 'email') as email,
        count(*) filter (where f.id is null) as without_profile
      from auth.users u left join public.fans f on f.auth_id = u.id::text`),
    // Novos torcedores por semana (8 semanas, incluindo as sem cadastro).
    rows<{ week: string; count: unknown }>(sql`
      select to_char(w.week, 'YYYY-MM-DD') as week, count(f.id) as count
      from generate_series(date_trunc('week', now()) - interval '7 weeks', date_trunc('week', now()), interval '1 week') as w(week)
      left join public.fans f on date_trunc('week', f.created_at) = w.week
      group by w.week order by w.week`),
    rows<{ name: string; slug: string; team: string | null; color: string | null; count: unknown }>(sql`
      -- Conta o principal e os outros pilotos que cada torcedor acompanha.
      select d.full_name as name, d.slug, t.name as team, t.color, count(*) as count
      from (
        select favorite_driver_id as driver_id from public.fans where favorite_driver_id is not null
        union all
        select drivers_id from public.fans_rels where path = 'otherDrivers' and drivers_id is not null
      ) f
      join public.drivers d on d.id = f.driver_id
      left join public.teams t on t.id = d.team_id
      group by d.id, t.id order by count desc, d.full_name limit 10`),
    rows<{ id: number; name: string; driver: string | null; created_at: string; newsletter: boolean }>(sql`
      select f.id, f.display_name as name, d.last_name as driver, f.created_at, f.newsletter
      from public.fans f left join public.drivers d on d.id = f.favorite_driver_id
      order by f.created_at desc limit 5`),
    rows<Record<string, unknown>>(sql`
      select count(*) filter (where _status = 'published') as published,
        count(*) filter (where _status is distinct from 'published') as drafts,
        count(*) filter (where newsletter_sent_at is not null) as emailed
      from public.posts`),
    rows<{ id: number; title: string; status: string; published_at: string | null; newsletter_sent_at: string | null }>(sql`
      select id, title, _status as status, published_at, newsletter_sent_at
      from public.posts order by coalesce(published_at, updated_at) desc limit 4`),
    rows<{ next_name: string | null; next_start: string | null; last_sync: string | null }>(sql`
      select
        (select title from public.races where race_start > now() order by race_start limit 1) as next_name,
        (select race_start from public.races where race_start > now() order by race_start limit 1) as next_start,
        (select max(results_synced_at) from public.races) as last_sync`),
  ])

  const f = fans[0]
  const a = auth[0]
  const p = posts[0]
  return {
    fans: {
      total: int(f.total),
      new7: int(f.new7),
      new30: int(f.new30),
      withDriver: int(f.with_driver),
      newsletter: int(f.newsletter),
      blocked: int(f.blocked),
    },
    auth: {
      accounts: int(a.accounts),
      active7: int(a.active7),
      google: int(a.google),
      email: int(a.email),
      withoutProfile: int(a.without_profile),
    },
    weeks: weeks.map((w) => ({ week: w.week, count: int(w.count) })),
    drivers: drivers.map((d) => ({ ...d, color: teamColor(d.color), count: int(d.count) })),
    latestFans,
    posts: { published: int(p.published), drafts: int(p.drafts), emailed: int(p.emailed) },
    latestPosts,
    f1: races[0],
  }
}

export type DashboardStats = Awaited<ReturnType<typeof getDashboardStats>>
