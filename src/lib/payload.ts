import config from '@payload-config'
import { getPayload } from 'payload'
import type { Media, Post, User } from '@/payload-types'

// Acesso ao Payload direto pelo servidor ("Local API"): sem passar por HTTP,
// as páginas leem o banco na hora do build ou da revalidação.
export const payload = () => getPayload({ config })

// Atenção: a Local API ignora as regras de acesso por padrão. Por isso o filtro de
// "publicado" fica explícito aqui, para rascunhos nunca aparecerem no site.
export async function getPublishedPosts() {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    depth: 1, // traz a capa e o autor junto, em vez de só o id
    limit: 100,
  })
  return docs
}

export async function getPostBySlug(slug: string) {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
}

// Os N posts publicados mais recentes, opcionalmente pulando alguns ids.
export async function getRecentPosts(limit: number, excludeIds: number[] = []) {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: {
      _status: { equals: 'published' },
      ...(excludeIds.length > 0 && { id: { not_in: excludeIds } }),
    },
    sort: '-publishedAt',
    depth: 1,
    limit,
  })
  return docs
}

// Posts publicados que marcaram um piloto ou um GP (campos "Pilotos" e "GPs" do painel).
// `in` num campo hasMany: "algum dos itens marcados é este id".
export async function getPostsAbout(field: 'drivers' | 'races' | 'wecEvents', id: number, limit = 6) {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: { _status: { equals: 'published' }, [field]: { in: [id] } },
    sort: '-publishedAt',
    depth: 1,
    limit,
  })
  return docs
}

// "Para você": posts que marcaram algum destes pilotos; se faltar, completa com os mais recentes.
// matched diz se algum veio pela escolha da pessoa (o título da seção muda).
export async function getPostsForDrivers(driverIds: number[], limit = 3) {
  const { docs } = driverIds.length
    ? await (await payload()).find({
        collection: 'posts',
        where: { _status: { equals: 'published' }, drivers: { in: driverIds } },
        sort: '-publishedAt',
        depth: 1,
        limit,
      })
    : { docs: [] }
  const filler = docs.length < limit ? await getRecentPosts(limit - docs.length, docs.map((d) => d.id)) : []
  return { posts: [...docs, ...filler], matched: docs.length > 0 }
}

// Posts de uma categoria (F1 ou WEC), dos mais recentes para os mais antigos.
export async function getPostsByCategory(category: 'f1' | 'wec', limit = 6) {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: { _status: { equals: 'published' }, category: { equals: category } },
    sort: '-publishedAt',
    depth: 1,
    limit,
  })
  return docs
}

// Posts relacionados: primeiro os escolhidos à mão no painel (campo "Posts relacionados"),
// depois completa com os mais recentes até chegar em `limit`. Nunca repete o próprio post.
export async function getRelatedPosts(post: Post, limit = 3) {
  const chosenIds = (post.relatedPosts ?? [])
    .map((p) => (typeof p === 'object' ? p.id : p))
    .filter((id) => id !== post.id)
    .slice(0, limit)

  // Busca de novo pelos ids para vir com capa e autor (e só os publicados).
  const chosen = chosenIds.length
    ? (
        await (await payload()).find({
          collection: 'posts',
          where: { id: { in: chosenIds }, _status: { equals: 'published' } },
          depth: 1,
          limit,
        })
      ).docs.sort((a, b) => chosenIds.indexOf(a.id) - chosenIds.indexOf(b.id)) // mantém a ordem escolhida
    : []

  const missing = limit - chosen.length
  if (missing === 0) return chosen

  const filler = await getRecentPosts(missing, [post.id, ...chosen.map((p) => p.id)])
  return [...chosen, ...filler]
}

// Relações chegam como objeto (depth >= 1) ou só como id: estes helpers tratam os dois casos.
export const asMedia = (value: Post['coverImage']): Media | null =>
  value && typeof value === 'object' ? value : null

export const authorName = (value: Post['author']) =>
  typeof value === 'object' ? (value as User).name : null

export const formatDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'America/Sao_Paulo',
      })
    : null
