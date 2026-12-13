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
