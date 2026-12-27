import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import { PRIMA_ORA_LIMIT } from './prima-ora'

let soldOut = false // depois do nº 100, nem pergunta mais ao banco

// Dá o próximo número livre, enquanto houver. Devolve o número ou null.
// O "advisory lock" é uma fila: duas contas criadas no mesmo instante passam uma de cada vez,
// então nunca recebem o mesmo número nem passam do limite.
export async function assignFounderNumber(p: Payload, fanId: number): Promise<number | null> {
  if (soldOut) return null
  try {
    return await (p.db as unknown as PostgresAdapter).drizzle.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext('prima_ora'))`)
      const { rows } = await tx.execute(sql`select coalesce(max(founder_number), 0)::int as last from fans`)
      const last = Number(rows[0].last)
      if (last >= PRIMA_ORA_LIMIT) {
        soldOut = true
        return null
      }
      const updated = await tx.execute(
        sql`update fans set founder_number = ${last + 1} where id = ${fanId} and founder_number is null and blocked is not true returning id`,
      )
      return updated.rows.length > 0 ? last + 1 : null
    })
  } catch (err) {
    // O selo nunca pode impedir alguém de criar a conta: na próxima visita, tenta de novo.
    p.logger.error({ err, msg: 'Prima Ora: não deu para dar o número' })
    return null
  }
}

export type Founder = { number: number; nickname: string; avatar: string | null; profile: string | null }

// Quem aparece na home: tem número, tem nickname, pediu para aparecer e não está bloqueado.
export async function getFounders(p: Payload) {
  const [{ docs }, last] = await Promise.all([
    p.find({
      collection: 'fans',
      where: {
        and: [
          { founderNumber: { exists: true } },
          { founderPublicAt: { exists: true } },
          { handle: { exists: true } },
          { blocked: { not_equals: true } },
        ],
      },
      sort: 'founderNumber',
      pagination: false,
      depth: 0,
      select: { founderNumber: true, handle: true, avatar: true, publicProfileAt: true },
    }),
    p.find({
      collection: 'fans',
      where: { founderNumber: { exists: true } },
      sort: '-founderNumber',
      limit: 1,
      depth: 0,
      select: { founderNumber: true },
    }),
  ])
  const founders = docs.map(
    (f): Founder => ({
      number: f.founderNumber!,
      nickname: f.handle!,
      avatar: f.avatar ?? null,
      profile: f.publicProfileAt ? `/torcedor/${f.handle}` : null,
    }),
  )
  return { founders, taken: last.docs[0]?.founderNumber ?? 0 }
}
