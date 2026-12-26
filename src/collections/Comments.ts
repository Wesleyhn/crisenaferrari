import type { CollectionConfig } from 'payload'
import { isAdmin, loggedIn } from '../access'
import { COMMENT_MAX } from '../lib/comments/text'

// Comentários do blog. Quem grava é o site (src/lib/comments/save.ts); aqui a equipe só modera.
// Aparecem na hora. Para tirar do ar: marque "Oculto".
export const Comments: CollectionConfig = {
  slug: 'comments',
  labels: { singular: 'Comentário', plural: 'Comentários' },
  admin: {
    group: 'Comunidade',
    useAsTitle: 'body',
    defaultColumns: ['body', 'fan', 'post', 'reportedBy', 'hidden', 'createdAt'],
    description:
      'Marque "Oculto" para tirar um comentário do site. Para ver as denúncias, filtre por "Denunciado por" existe. Denúncia sem motivo: esvazie esse campo.',
  },
  defaultSort: '-createdAt',
  access: {
    read: loggedIn, // o site público usa /api/comentarios, que devolve só o que pode aparecer
    create: () => false,
    update: loggedIn, // moderar; os campos do autor ficam travados abaixo
    delete: isAdmin,
  },
  hooks: {
    // Apagou um comentário no painel: as respostas dele vão junto.
    beforeDelete: [
      async ({ req, id }) => {
        await req.payload.delete({ collection: 'comments', where: { parent: { equals: id } }, req })
      },
    ],
  },
  fields: [
    {
      name: 'body',
      label: 'Comentário',
      type: 'textarea',
      maxLength: COMMENT_MAX,
      access: { update: () => false }, // ninguém põe palavras na boca do torcedor
      // Vazio = a pessoa apagou, mas havia respostas de outros (ver removeOwnComment).
      admin: { description: 'Vazio = apagado pelo autor. Fica só o lugar, por causa das respostas.' },
    },
    { name: 'fan', label: 'Torcedor', type: 'relationship', relationTo: 'fans', index: true, access: { update: () => false } },
    { name: 'post', label: 'Post', type: 'relationship', relationTo: 'posts', required: true, index: true, access: { update: () => false } },
    {
      name: 'parent',
      label: 'Resposta a',
      type: 'relationship',
      relationTo: 'comments',
      index: true,
      access: { update: () => false },
    },
    { name: 'hidden', label: 'Oculto', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      name: 'reportedBy',
      label: 'Denunciado por',
      type: 'relationship',
      relationTo: 'fans',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
  ],
}
