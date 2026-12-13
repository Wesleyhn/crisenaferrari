import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { loggedIn, publishedOrLoggedIn } from '../access'
import type { Post } from '../payload-types'

// "Análise do GP de São Paulo!" → "analise-do-gp-de-sao-paulo"
// (o slugify padrão do Payload apagaria as letras acentuadas)
const slugifyPtBr = (value: unknown) =>
  typeof value === 'string'
    ? value
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '') // remove acentos
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    : undefined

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
  } catch {
    // Fora do Next (ex.: rodando migrações pelo terminal) não há páginas para refazer.
  }
}

const revalidateAfterChange: CollectionAfterChangeHook<Post> = ({ doc, context }) => {
  if (!context.disableRevalidate) revalidate()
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
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
}
