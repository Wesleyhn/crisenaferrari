import type { CollectionConfig } from 'payload'
import { countryOptions } from '../../lib/f1/format'
import { slugifyPtBr } from '../../lib/slugify'
import { ROBOT_CONTEXT, normalizeRows } from '../../lib/wec/sync'
import { classOptions, wecAccess, wecGroup, wecHooks } from './shared'

// Etapas do WEC: calendário, programação e resultado, tudo numa tela só.
// Depois da corrida, o ADM preenche o pódio de cada classe e a posição dos carros da Ferrari.
export const WecEvents: CollectionConfig = {
  slug: 'wec-events',
  labels: { singular: 'Etapa', plural: 'Etapas' },
  access: wecAccess,
  hooks: {
    ...wecHooks,
    // Quem mexeu no resultado? Se foi uma pessoa no painel, o robô passa a respeitar
    // (não sobrescreve mais). O robô se identifica pelo "context" da gravação.
    beforeChange: [
      ({ data, originalDoc, req }) => {
        if (req.context[ROBOT_CONTEXT] || !Array.isArray(data.results)) return data
        const before = normalizeRows(originalDoc?.results ?? [])
        const after = normalizeRows(data.results)
        if (before !== after) data.resultsSource = data.results.length > 0 ? 'manual' : null
        return data
      },
    ],
  },
  admin: {
    group: wecGroup,
    useAsTitle: 'title',
    defaultColumns: ['title', 'round', 'raceStart'],
    description: 'Calendário do Mundial de Endurance. Depois de cada corrida, preencha a aba Resultado.',
  },
  defaultSort: '-raceStart',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Etapa',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'season', label: 'Temporada', type: 'number', required: true, index: true, admin: { width: '25%' } },
                { name: 'round', label: 'Etapa nº', type: 'number', required: true, admin: { width: '25%' } },
                { name: 'duration', label: 'Duração', type: 'text', admin: { width: '50%', description: 'Ex.: 6 horas, 1812 km, 24 horas' } },
              ],
            },
            { name: 'name', label: 'Nome', type: 'text', required: true, admin: { description: 'Ex.: 24 Horas de Le Mans' } },
            {
              type: 'row',
              fields: [
                { name: 'circuitName', label: 'Circuito', type: 'text', admin: { width: '40%' } },
                { name: 'locality', label: 'Cidade', type: 'text', admin: { width: '30%' } },
                { name: 'country', label: 'País', type: 'select', options: countryOptions, admin: { width: '30%' } },
              ],
            },
            {
              name: 'raceStart',
              label: 'Largada',
              type: 'date',
              required: true,
              index: true,
              admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'No horário do seu computador (Brasília).' },
            },
            {
              name: 'sessions',
              label: 'Outras sessões',
              type: 'array',
              labels: { singular: 'Sessão', plural: 'Sessões' },
              admin: { description: 'Opcional: treinos, classificação, Hyperpole.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', label: 'Sessão', type: 'text', required: true, admin: { width: '50%', description: 'Ex.: Hyperpole' } },
                    { name: 'at', label: 'Início', type: 'date', required: true, admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Resultado',
          description:
            'O robô preenche sozinho com os dados da OpenWEC nos dias seguintes à corrida. ' +
            'Se você editar à mão, o robô não mexe mais nesta etapa.',
          fields: [
            {
              name: 'results',
              label: 'Resultado',
              type: 'array',
              labels: { singular: 'Linha', plural: 'Linhas' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'carClass', label: 'Classe', type: 'select', required: true, defaultValue: 'hypercar', options: classOptions, admin: { width: '20%' } },
                    { name: 'position', label: 'Posição', type: 'number', min: 1, admin: { width: '15%', description: 'Na classe. Vazio = não terminou.' } },
                    {
                      name: 'car',
                      label: 'Carro da Ferrari',
                      type: 'relationship',
                      relationTo: 'wec-cars',
                      admin: { width: '30%', description: 'Se for Ferrari, escolha aqui.' },
                    },
                    { name: 'entrant', label: 'Outro carro', type: 'text', admin: { width: '35%', description: 'Se não for Ferrari. Ex.: #7 Toyota' } },
                  ],
                },
                { name: 'note', label: 'Observação', type: 'text', admin: { description: 'Opcional. Ex.: abandonou na hora 5, punição de 30s.' } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Gerado do nome e da temporada.' },
      hooks: {
        beforeChange: [({ siblingData, value }) =>
          siblingData.name && siblingData.season ? slugifyPtBr(`${siblingData.name} ${siblingData.season}`) : value],
      },
    },
    {
      name: 'resultsSource',
      label: 'Origem do resultado',
      type: 'select',
      options: [
        { label: 'Robô (OpenWEC)', value: 'openwec' },
        { label: 'Manual (painel)', value: 'manual' },
      ],
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Para devolver ao robô: apague as linhas da aba Resultado e salve.',
      },
    },
    {
      // "24 Horas de Le Mans 2027": o nome se repete todo ano, então o painel mostra com o ano.
      name: 'title',
      type: 'text',
      admin: { hidden: true },
      hooks: {
        beforeChange: [({ siblingData, value }) =>
          siblingData.name && siblingData.season ? `${siblingData.name} ${siblingData.season}` : value],
      },
    },
  ],
}
