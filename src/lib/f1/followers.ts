import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import { teamColor } from './format'

// Quantos torcedores acompanham cada piloto. Usado no painel e na página /pilotos.
// Só totais: daqui não sai quem escolheu quem.
export async function getDriverFollowers(payload: Payload) {
  const db = (payload.db as unknown as PostgresAdapter).drizzle
  const { rows } = await db.execute(sql`
    -- Conta o principal e os outros pilotos que cada torcedor acompanha.
    -- Parte de "drivers" (left join) para trazer também quem ninguém acompanha (count = 0).
    select d.full_name as name, d.slug, t.name as team, t.color,
      count(f.driver_id) as count,
      count(f.driver_id) filter (where f.is_main) as main
    from public.drivers d
    left join (
      select favorite_driver_id as driver_id, true as is_main from public.fans where favorite_driver_id is not null
      union all
      select drivers_id, false from public.fans_rels where path = 'otherDrivers' and drivers_id is not null
    ) f on f.driver_id = d.id
    left join public.teams t on t.id = d.team_id
    group by d.id, t.id order by count desc, main desc, d.full_name`)
  return (rows as { name: string; slug: string; team: string | null; color: string | null; count: unknown; main: unknown }[]).map(
    (d) => ({ ...d, color: teamColor(d.color), count: Number(d.count), main: Number(d.main) }),
  )
}
