import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { cleanXHandle, isXHandle } from '../../lib/x-handle'
import { f1Access, f1Group, syncedNote } from './shared'

// Tabela "drivers": uma linha por piloto.
export const Drivers: CollectionConfig = {
  slug: 'drivers',
  labels: { singular: 'Piloto', plural: 'Pilotos' },
  access: f1Access,
  admin: {
    group: f1Group,
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'code', 'number', 'team'],
    description: `${syncedNote} Menos as páginas do X, que são cadastradas aqui.`,
  },
  defaultSort: 'lastName',
  hooks: {
    afterChange: [
      ({ doc, previousDoc }) => {
        // A página do piloto é estática: refaz só quando as indicações mudam.
        // (Quando o robô muda os outros campos, ele mesmo manda refazer o site.)
        if (JSON.stringify(doc.xPages ?? []) === JSON.stringify(previousDoc?.xPages ?? [])) return doc
        try {
          revalidatePath(`/pilotos/${doc.slug}`)
        } catch {
          // Fora do Next (scripts) não há página para refazer.
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'apiId', label: 'ID na API', type: 'text', required: true, unique: true, index: true },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Usado na URL.' } },
    { name: 'fullName', label: 'Nome completo', type: 'text', required: true },
    { name: 'firstName', label: 'Nome', type: 'text', required: true },
    { name: 'lastName', label: 'Sobrenome', type: 'text', required: true },
    { name: 'code', label: 'Sigla', type: 'text', admin: { description: 'Ex.: LEC, HAM.' } },
    { name: 'number', label: 'Número', type: 'number' },
    { name: 'nationality', label: 'Nacionalidade', type: 'text' },
    { name: 'dateOfBirth', label: 'Nascimento', type: 'date' },
    {
      // Relação (chave estrangeira): a equipe atual do piloto, pela última corrida.
      name: 'team',
      label: 'Equipe atual',
      type: 'relationship',
      relationTo: 'teams',
    },
    { name: 'headshotUrl', label: 'Foto (URL)', type: 'text', admin: { description: 'Vem da OpenF1.' } },
    {
      name: 'xPages',
      label: 'Páginas do X que indicamos',
      labels: { singular: 'Página', plural: 'Páginas' },
      type: 'array',
      maxRows: 3,
      admin: { description: 'Aparecem na página do piloto. Combine com a página antes de publicar. O robô não mexe aqui.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', label: 'Nome da página', type: 'text', required: true, maxLength: 50, admin: { width: '50%' } },
            {
              name: 'handle',
              label: '@ no X',
              type: 'text',
              required: true,
              admin: { width: '50%', description: 'Pode colar o link do perfil.' },
              hooks: { beforeValidate: [({ value }) => cleanXHandle(value)] },
              validate: (value: unknown) => isXHandle(value) || 'Use o @ do perfil no X (até 15 letras, números ou _).',
            },
          ],
        },
        {
          name: 'note',
          label: 'Descrição curta',
          type: 'text',
          maxLength: 90,
          admin: { description: 'Opcional. Ex.: Notícias e estatísticas em português.' },
        },
      ],
    },
  ],
}
