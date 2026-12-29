import 'server-only'
import { cache } from 'react'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import { payload } from '@/lib/payload'
import { assignFounderNumber } from '@/lib/prima-ora-db'
import { createClient } from '@/lib/supabase/server'
import type { Fan } from '@/payload-types'

export type AuthUser = { id: string; email?: string; name?: string }

// O Google manda o nome em user_metadata (full_name ou name); o link mágico não manda.
const nameFrom = (meta: unknown) => {
  const m = (meta ?? {}) as Record<string, unknown>
  return [m.full_name, m.name].find((v): v is string => typeof v === 'string' && v.trim() !== '')
}

// Converte o usuário que o Supabase devolve logo após o login.
export const toAuthUser = (u: { id: string; email?: string; user_metadata?: unknown }): AuthUser => ({
  id: u.id,
  email: u.email,
  name: nameFrom(u.user_metadata),
})

// Quem está logado? Use isto para PROTEGER páginas e dados.
// getClaims confere a assinatura do token: um cookie forjado não passa.
// (getSession só lê o cookie, sem conferir, então nunca serve para dar acesso.)
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims?.sub) return null
  const { claims } = data
  return { id: claims.sub, email: claims.email as string | undefined, name: nameFrom(claims.user_metadata) }
})

// Nome inicial: o primeiro nome que veio do Google; sem isso, "Tifoso 1234".
// Só a própria pessoa vê este nome. Em público aparece o nickname, que ela mesma escolhe.
const defaultName = (user: AuthUser) =>
  user.name?.split(/\s+/)[0]?.slice(0, 30) || `Tifoso ${Math.floor(1000 + Math.random() * 9000)}`

// Busca o perfil do torcedor; no primeiro login, cria. depth 2 traz também a equipe de cada piloto.
export async function ensureFan(user: AuthUser, depth = 1): Promise<Fan> {
  const fan = await findOrCreateFan(user, depth)
  if (fan.founderNumber || fan.blocked) return fan
  // Entre os 100 primeiros? Ganha o número do selo Prima Ora.
  return { ...fan, founderNumber: await assignFounderNumber(await payload(), fan.id) }
}

async function findOrCreateFan(user: AuthUser, depth: number): Promise<Fan> {
  const p = await payload()
  const { docs } = await p.find({ collection: 'fans', where: { authId: { equals: user.id } }, limit: 1, depth })
  if (docs[0]) return docs[0]
  try {
    return await p.create({
      collection: 'fans',
      data: { authId: user.id, displayName: defaultName(user), termsAcceptedAt: new Date().toISOString() },
      depth,
    })
  } catch (err) {
    // Duas abas abrindo ao mesmo tempo: a outra já criou (authId é único). Busca de novo.
    const again = await p.find({ collection: 'fans', where: { authId: { equals: user.id } }, limit: 1, depth })
    if (again.docs[0]) return again.docs[0]
    throw err
  }
}

// Apaga TUDO do torcedor (direito de exclusão da LGPD): o perfil no Payload e o
// usuário no Supabase Auth. Apagar de auth.users apaga junto as sessões e os vínculos
// com o Google. O Payload conecta como "postgres", que tem permissão para isso,
// então não precisamos da chave secreta do Supabase no site.
export async function deleteFanAccount(authId: string) {
  const p = await payload()
  await p.delete({ collection: 'fans', where: { authId: { equals: authId } } })
  await (p.db as unknown as PostgresAdapter).drizzle.execute(sql`delete from auth.users where id = ${authId}::uuid`)
}

// Para onde voltar depois do login. Só aceita caminhos DESTE site ("/conta"),
// nunca "https://outro-site" ou "//outro-site": isso evita o golpe do "open redirect",
// em que um link nosso levaria a vítima para uma página falsa.
export function safeNext(next: string | null | undefined, fallback = '/conta') {
  // Barra invertida e tabulação também não: o navegador lê "/\site" e "/<tab>/site" como "//site".
  if (!next || !next.startsWith('/') || next.startsWith('//') || /[\\\u0000-\u001f]/.test(next)) return fallback
  return next
}

// O torcedor logado também é da equipe do site (está em Usuários do painel, com o mesmo e-mail)?
// Serve só para mostrar o atalho do painel: para entrar no /admin, o Payload pede o login dele.
// O e-mail vem do token conferido do Supabase (Google ou link mágico), então já foi verificado.
export const isStaff = cache(async (user: AuthUser): Promise<boolean> => {
  if (!user.email) return false
  const { totalDocs } = await (await payload()).count({
    collection: 'users',
    where: { email: { equals: user.email.toLowerCase() } },
    overrideAccess: true, // a consulta é do servidor, não de quem está navegando
  })
  return totalDocs > 0
})
