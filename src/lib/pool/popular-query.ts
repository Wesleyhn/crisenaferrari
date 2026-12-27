import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import { teamColor } from '@/lib/f1/format'
import { summarizePicks, type PopularRow } from './popular'

// Soma os palpites de um GP dentro do banco. Usado em /bolao, na home e no painel.
// Quem está bloqueado não joga, então não entra na conta.
export async function getPopularPicks(payload: Payload, raceId: number) {
  const db = (payload.db as unknown as PostgresAdapter).drizzle
  // "values" transforma as 6 colunas de cada palpite em 6 linhas, para contar tudo de uma vez.
  const { rows } = await db.execute(sql`
    select v.kind, v.value, count(*) as count, count(*) filter (where v.win) as wins, d.last_name as name, t.color
    from public.predictions p
    join public.fans f on f.id = p.fan_id and f.blocked is not true
    cross join lateral (values
      ('podium', p.first_id, true), ('podium', p.second_id, false), ('podium', p.third_id, false),
      ('pole', p.pole_id, false),
      ('ferrariBest', p.ferrari_best::int, false), ('ferrariOther', p.ferrari_other::int, false)
    ) as v(kind, value, win)
    left join public.drivers d on v.kind in ('podium', 'pole') and d.id = v.value
    left join public.teams t on t.id = d.team_id
    where p.race_id = ${raceId}
    group by v.kind, v.value, d.id, t.id`)
  return summarizePicks(
    (rows as (Omit<PopularRow, 'count' | 'wins'> & { count: unknown; wins: unknown })[]).map((r) => ({
      ...r,
      value: Number(r.value),
      count: Number(r.count),
      wins: Number(r.wins),
      color: r.name ? teamColor(r.color) : null,
    })),
  )
}

export type PopularPicks = Awaited<ReturnType<typeof getPopularPicks>>
