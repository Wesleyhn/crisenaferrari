import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../access'
import { sendPostNewsletter } from '../lib/newsletter/send'
import { MAX_OPTIONS, pollProblem } from '../lib/poll/rules'
import { takeawayLines } from '../lib/post-outline'
import { slugifyPtBr } from '../lib/slugify'
import type { Post } from '../payload-types'

const MAX_TAKEAWAYS = 4

// O blog é gerado como página estática. Quando um post muda no painel,
// estes hooks pedem ao Next para refazer as páginas afetadas na hora.
// Um post aparece em vários lugares (home, /blog e "relacionados" dos outros posts),
// então refazemos todos eles: o segundo argumento 'page' com o caminho do arquivo
// ('/(site)/blog/[slug]', com o grupo de rotas) vale para todas as páginas de post de uma vez.
const revalidate = () => {
  try {
    revalidatePath('/')
    revalidatePath('/blog')
    revalidatePath('/(site)/blog/[slug]', 'page')
    // Posts também aparecem nas páginas dos pilotos e dos GPs marcados neles.
    revalidatePath('/(site)/pilotos/[slug]', 'page')
    revalidatePath('/(site)/gp/[slug]', 'page')
    // Posts de WEC aparecem em /wec e nas páginas das etapas.
    revalidatePath('/wec')
    revalidatePath('/(site)/wec/[slug]', 'page')
  } catch {
    // Fora do Next (ex.: rodando migrações pelo terminal) não há páginas para refazer.
  }
}

const revalidateAfterChange: CollectionAfterChangeHook<Post> = ({ doc, context }) => {
  if (!context.disableRevalidate) revalidate()
  return doc
}

// Newsletter: manda o post por e-mail na PRIMEIRA publicação.
// Condições, todas obrigatórias:
//  - o post acabou de passar de rascunho para publicado (salvar um post já publicado não conta);
//  - "Enviar por e-mail ao publicar" está marcado;
//  - ainda não foi enviado (newsletterSentAt vazio), então despublicar e publicar de novo não reenvia.
// Se o e-mail falhar, o post continua publicado: o erro só vai para o log.
const sendNewsletterAfterChange: CollectionAfterChangeHook<Post> = async ({ doc, previousDoc, req, context }) => {
  const justPublished = doc._status === 'published' && previousDoc?._status !== 'published'
  if (context.skipNewsletter || !justPublished || !doc.sendNewsletter || doc.newsletterSentAt) return doc

  try {
    const count = await sendPostNewsletter(req.payload, doc)
    // Registra o envio. skipNewsletter evita que este update dispare o hook de novo.
    await req.payload.update({
      collection: 'posts',
      id: doc.id,
      data: { newsletterSentAt: new Date().toISOString() },
      context: { skipNewsletter: true, disableRevalidate: true },
      req,
    })
    req.payload.logger.info(`Newsletter: "${doc.title}" enviado para ${count} torcedor(es)`)
  } catch (err) {
    req.payload.logger.error({ err }, `Newsletter: falha ao enviar "${doc.title}"`)
  }
  return doc
}

const revalidateAfterDelete: CollectionAfterDeleteHook<Post> = ({ doc }) => {
  revalidate()
  return doc
}

export const Posts: CollectionConfig<'posts'> = {
  slug: 'posts',
  labels: { singular: 'Post', plural: 'Posts' },
  admin: {
    group: 'Blog',
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', '_status', 'publishedAt'],
    // Botão "Ver no site" dentro do painel.
    preview: (doc) => (doc?.slug ? `/blog/${doc.slug}` : null),
  },
  access: {
    read: publishedOrLoggedIn,
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  // Rascunhos: o post só aparece no site depois de clicar em "Publicar".
  versions: {
    drafts: true,
    maxPerDoc: 20,
  },
  defaultSort: '-publishedAt',
  fields: [
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
    },
    {
      name: 'excerpt',
      label: 'Resumo',
      type: 'textarea',
      required: true,
      maxLength: 280,
      admin: {
        description: 'Aparece na lista do blog e na prévia do link no WhatsApp e no X.',
      },
    },
    {
      name: 'takeaways',
      label: 'Em resumo',
      type: 'textarea',
      validate: (value: unknown) => takeawayLines(typeof value === 'string' ? value : '').length <= MAX_TAKEAWAYS || `No máximo ${MAX_TAKEAWAYS} frases, uma por linha.`,
      admin: {
        description: 'Opcional. Até 4 frases, uma por linha: o essencial para quem tem pressa. Aparece num quadro no alto do post.',
        rows: 4,
      },
    },
    {
      name: 'coverImage',
      label: 'Imagem de capa',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'content',
      label: 'Conteúdo',
      type: 'richText',
      required: true,
    },
    {
      name: 'poll',
      label: 'Enquete',
      type: 'group',
      admin: { description: 'Opcional. Aparece no fim do texto. Só vota quem tem conta, um voto por pessoa.' },
      fields: [
        {
          name: 'question',
          label: 'Pergunta',
          type: 'text',
          maxLength: 120,
          admin: { placeholder: 'Quem deve assumir a Ferrari?' },
        },
        {
          name: 'options',
          label: 'Respostas',
          labels: { singular: 'Resposta', plural: 'Respostas' },
          type: 'array',
          maxRows: MAX_OPTIONS,
          // Confere a enquete inteira num lugar só. Rascunho pode ficar pela metade.
          validate: (value: unknown, { siblingData }: { siblingData: unknown }) =>
            pollProblem((siblingData as { question?: unknown })?.question, value) ?? true,
          admin: {
            description: 'De 2 a 4. Depois que as pessoas votarem, corrija só erros de digitação: apagar uma resposta descarta os votos dela, e trocar o sentido muda o voto de quem já escolheu.',
          },
          fields: [{ name: 'text', label: 'Texto', type: 'text', required: true, maxLength: 60 }],
        },
      ],
    },
    // Campos da barra lateral
    slugField({
      position: 'sidebar',
      slugify: ({ valueToSlugify }) => slugifyPtBr(valueToSlugify),
    }),
    {
      name: 'author',
      label: 'Autor',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: { position: 'sidebar' },
      // Já vem preenchido com quem está escrevendo.
      defaultValue: ({ user }) => user?.id,
    },
    {
      name: 'relatedPosts',
      label: 'Posts relacionados',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      maxRows: 3,
      admin: {
        position: 'sidebar',
        description: 'Opcional. Até 3; as vagas que sobrarem são preenchidas com os posts mais recentes.',
      },
      // Não deixa escolher o próprio post como relacionado.
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
    // Categoria: de qual campeonato o post fala. Filtra o /blog e leva os posts de WEC para /wec.
    {
      name: 'category',
      label: 'Categoria',
      type: 'select',
      required: true,
      defaultValue: 'f1',
      index: true,
      options: [
        { label: 'Fórmula 1', value: 'f1' },
        { label: 'WEC (Endurance)', value: 'wec' },
      ],
      admin: { position: 'sidebar' },
    },
    // Assuntos do post: ligam o texto às páginas de F1 do site.
    // Um post sobre a corrida de Interlagos marca "GP do Brasil 2026" e os pilotos citados;
    // ele passa a aparecer na página de cada um, e o post ganha links para elas.
    {
      name: 'drivers',
      label: 'Pilotos',
      type: 'relationship',
      relationTo: 'drivers',
      hasMany: true,
      admin: {
        position: 'sidebar',
        description: 'Opcional. O post aparece na página de cada piloto marcado.',
        condition: (data) => data?.category !== 'wec',
        sortOptions: 'lastName',
      },
    },
    {
      name: 'races',
      label: 'GPs',
      type: 'relationship',
      relationTo: 'races',
      hasMany: true,
      admin: {
        position: 'sidebar',
        description: 'Opcional. O post aparece na página de cada GP marcado.',
        sortOptions: '-raceStart',
        condition: (data) => data?.category !== 'wec',
      },
    },
    {
      name: 'wecEvents',
      label: 'Etapas do WEC',
      type: 'relationship',
      relationTo: 'wec-events',
      hasMany: true,
      admin: {
        position: 'sidebar',
        description: 'Opcional. O post aparece na página de cada etapa marcada.',
        sortOptions: '-raceStart',
        condition: (data) => data?.category === 'wec',
      },
    },
    // Newsletter: na PRIMEIRA vez que o post é publicado, vai por e-mail para quem
    // ativou a newsletter. O envio fica registrado e nunca se repete (nem ao editar).
    {
      name: 'sendNewsletter',
      label: 'Enviar por e-mail ao publicar',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Desmarque para notas rápidas ou correções que não merecem e-mail.',
        condition: (data) => !data?.newsletterSentAt,
      },
    },
    {
      name: 'newsletterSentAt',
      label: 'Enviado por e-mail em',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
        condition: (data) => Boolean(data?.newsletterSentAt),
      },
    },
    {
      name: 'publishedAt',
      label: 'Data de publicação',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
        description: 'Preenchida sozinha ao publicar, se ficar vazia.',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) return new Date().toISOString()
            return value
          },
        ],
      },
    },
  ],
  hooks: {
    // Post apagado: os votos, as reações e os comentários vão junto (primeiro as respostas, depois as conversas).
    beforeDelete: [
      async ({ req, id }) => {
        await req.payload.delete({ collection: 'poll-votes', where: { post: { equals: id } }, req })
        await req.payload.delete({ collection: 'reactions', where: { post: { equals: id } }, req })
        await req.payload.delete({ collection: 'comments', where: { post: { equals: id }, parent: { exists: true } }, req })
        await req.payload.delete({ collection: 'comments', where: { post: { equals: id } }, req })
      },
    ],
    afterChange: [revalidateAfterChange, sendNewsletterAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
}
