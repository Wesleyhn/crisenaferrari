import type { Field } from 'payload'
import { cleanXHandle, isXHandle } from '../../lib/x-handle'

// Perfis parceiros no X. O mesmo campo serve para Pilotos e Equipes.
export const xPagesField = (description: string): Field => ({
  name: 'xPages',
  label: 'Perfis parceiros no X',
  labels: { singular: 'Perfil', plural: 'Perfis' },
  type: 'array',
  maxRows: 3,
  admin: { description: `${description} Combine com o perfil antes de publicar. O robô não mexe aqui.` },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Nome do perfil', type: 'text', required: true, maxLength: 50, admin: { width: '50%' } },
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
})

// O robô regrava pilotos e equipes todo dia: as páginas só são refeitas quando os perfis mudam.
export const xPagesChanged = (doc: { xPages?: unknown }, previous?: { xPages?: unknown }) =>
  JSON.stringify(doc.xPages ?? []) !== JSON.stringify(previous?.xPages ?? [])
