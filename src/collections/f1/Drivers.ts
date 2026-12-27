import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { f1Access, f1Group, syncedNote } from './shared'
import { xPagesChanged, xPagesField } from './x-pages'

// Tabela "drivers": uma linha por piloto.
export const Drivers: CollectionConfig = {
  slug: 'drivers',
  labels: { singular: 'Piloto', plural: 'Pilotos' },
  access: f1Access,
  admin: {
    group: f1Group,
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'code', 'number', 'team'],
    description: `${syncedNote} Menos os perfis parceiros, que são cadastrados aqui.`,
  },
  defaultSort: 'lastName',
  hooks: {
    afterChange: [
      ({ doc, previousDoc }) => {
        // A página do piloto é estática: refaz só quando as indicações mudam.
        // (Quando o robô muda os outros campos, ele mesmo manda refazer o site.)
        if (!xPagesChanged(doc, previousDoc)) return doc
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
    xPagesField('Aparecem na página do piloto e, para quem acompanha ele, na home e em Minha conta.'),
  ],
}
