// Manda UM e-mail de teste da newsletter, sem publicar nada e sem mexer no banco:
//   npm run newsletter:teste -- voce@exemplo.com              → usa o post mais recente
//   npm run newsletter:teste -- voce@exemplo.com slug-do-post → usa esse post
// Precisa da RESEND_API_KEY no .env. O link "Sair da newsletter" do teste não descadastra ninguém.
import config from '@payload-config'
import { getPayload } from 'payload'
import { sendTestEmail } from '../lib/newsletter/send'

const [to, slug] = process.argv.slice(2)
if (!to?.includes('@')) {
  console.error('Uso: npm run newsletter:teste -- voce@exemplo.com [slug-do-post]')
  process.exit(1)
}

const payload = await getPayload({ config })
const { docs } = await payload.find({
  collection: 'posts',
  where: slug ? { slug: { equals: slug } } : { _status: { equals: 'published' } },
  sort: '-publishedAt',
  limit: 1,
  depth: 1,
})
if (!docs[0]) {
  console.error(slug ? `Post "${slug}" não encontrado.` : 'Nenhum post publicado.')
  process.exit(1)
}

await sendTestEmail(payload, docs[0], to)
console.log(`Enviado: "${docs[0].title}" → ${to}`)
process.exit(0)
