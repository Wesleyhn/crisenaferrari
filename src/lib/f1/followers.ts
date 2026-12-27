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

// Quantos torcedores cada equipe tem: vale a equipe escolhida em Minha conta ou, sem escolha, a do piloto
// principal. É a mesma regra (e o mesmo total) do duelo de torcidas. "chosen" = quem escolheu a equipe.
export async function getTeamFans(payload: Payload) {
  const db = (payload.db as unknown as PostgresAdapter).drizzle
  const { rows } = await db.execute(sql`
    select t.name, t.slug, t.color, count(f.id) as count, count(f.favorite_team_id) as chosen
    from public.teams t
    left join (
      select f.id, f.favorite_team_id, coalesce(f.favorite_team_id, d.team_id) as team_id
      from public.fans f left join public.drivers d on d.id = f.favorite_driver_id
      where f.blocked is not true
    ) f on f.team_id = t.id
    group by t.id order by count desc, t.name`)
  return (rows as { name: string; slug: string; color: string | null; count: unknown; chosen: unknown }[]).map((t) => ({
    ...t,
    color: teamColor(t.color),
    count: Number(t.count),
    chosen: Number(t.chosen),
  }))
}
