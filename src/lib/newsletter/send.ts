import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import type { Media, Post, User } from '@/payload-types'
import { postEmailHtml, postEmailText, type PostEmail } from './template'
import { siteUrl, unsubscribeUrls } from './token'

// Envio da newsletter pelo Resend (API HTTP, sem biblioteca extra).
// Cada torcedor recebe um e-mail SÓ DELE: ninguém vê o endereço dos outros,
// e cada um leva o próprio link de descadastro.

const FROM = () => process.env.NEWSLETTER_FROM || 'Crise na Ferrari <newsletter@crisenaferrari.com.br>'
const BATCH = 100 // limite do endpoint /emails/batch do Resend

type Message = { to: string; subject: string; html: string; text: string; headers: Record<string, string> }

async function resendBatch(messages: Message[]) {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('RESEND_API_KEY não configurada')
  for (let i = 0; i < messages.length; i += BATCH) {
    const res = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(messages.slice(i, i + BATCH).map((m) => ({ from: FROM(), ...m }))),
    })
    if (!res.ok) throw new Error(`Resend respondeu ${res.status}: ${(await res.text()).slice(0, 300)}`)
  }
}

// Monta o conteúdo comum do e-mail a partir do post.
export async function postEmailContent(payload: Payload, post: Post) {
  const media =
    post.coverImage && typeof post.coverImage === 'object'
      ? (post.coverImage as Media)
      : post.coverImage
        ? await payload.findByID({ collection: 'media', id: post.coverImage, depth: 0 }).catch(() => null)
        : null
  const author =
    post.author && typeof post.author === 'object'
      ? (post.author as User).name
      : post.author
        ? (await payload.findByID({ collection: 'users', id: post.author, depth: 0 }).catch(() => null))?.name
        : null
  const coverUrl = media?.url ? (media.url.startsWith('http') ? media.url : `${siteUrl()}${media.url}`) : null
  return { title: post.title, excerpt: post.excerpt, url: `${siteUrl()}/blog/${post.slug}`, coverUrl, author }
}

// Um e-mail para um destinatário (usado no envio em massa e no teste).
export function buildMessage(content: Omit<PostEmail, 'unsubscribeUrl'>, to: string, fanId: number): Message {
  const { page, oneClick } = unsubscribeUrls(fanId)
  const data = { ...content, unsubscribeUrl: page }
  return {
    to,
    subject: content.title,
    html: postEmailHtml(data),
    text: postEmailText(data),
    // Botão "Cancelar inscrição" nativo do Gmail e do Apple Mail (RFC 8058).
    // Desde 2024, Gmail e Yahoo exigem isso de quem manda e-mail em quantidade.
    headers: { 'List-Unsubscribe': `<${oneClick}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  }
}

// Quem recebe: torcedores com a newsletter ligada, não bloqueados, com e-mail confirmado
// e que escolheram o assunto do post ("F1 e WEC", "Só F1" ou "Só WEC").
// O e-mail fica só no Supabase Auth (auth.users); juntamos com o perfil na hora de enviar.
async function subscribers(payload: Payload, category: string) {
  const db = (payload.db as unknown as PostgresAdapter).drizzle
  const { rows } = await db.execute(sql`
    select f.id, u.email
    from public.fans f
    join auth.users u on u.id::text = f.auth_id
    where f.newsletter = true
      and coalesce(f.blocked, false) = false
      and u.email is not null
      and u.email_confirmed_at is not null
      and coalesce(f.newsletter_topic::text, 'all') in ('all', ${category})
  `)
  return rows as { id: number; email: string }[]
}

export async function sendPostNewsletter(payload: Payload, post: Post) {
  const content = await postEmailContent(payload, post)
  const list = await subscribers(payload, post.category ?? 'f1')
  if (list.length > 0) await resendBatch(list.map((s) => buildMessage(content, s.email, s.id)))
  return list.length
}

export const sendTestEmail = async (payload: Payload, post: Post, to: string) =>
  resendBatch([buildMessage(await postEmailContent(payload, post), to, 0)])
