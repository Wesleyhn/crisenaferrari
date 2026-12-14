import type { CollectionConfig } from 'payload'
import { classOptions, wecAccess, wecGroup, wecHooks } from './shared'

// Carros que acompanhamos no WEC (os da Ferrari). Cada temporada tem o seu cadastro,
// porque número, modelo e tripulação mudam de um ano para o outro.
export const WecCars: CollectionConfig = {
  slug: 'wec-cars',
  labels: { singular: 'Carro', plural: 'Carros' },
  access: wecAccess,
  hooks: wecHooks,
  admin: {
    group: wecGroup,
    useAsTitle: 'title',
    defaultColumns: ['title', 'model', 'carClass', 'season'],
    description: 'Os carros da Ferrari em cada temporada, com a tripulação. Aparecem em /wec.',
  },
  defaultSort: ['-season', 'number'],
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'season', label: 'Temporada', type: 'number', required: true, index: true, admin: { width: '25%' } },
        { name: 'number', label: 'Número', type: 'text', required: true, admin: { width: '25%', description: 'Ex.: 50' } },
        {
          name: 'carClass',
          label: 'Classe',
          type: 'select',
          required: true,
          defaultValue: 'hypercar',
          options: classOptions,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'team', label: 'Equipe', type: 'text', required: true, admin: { width: '50%', description: 'Ex.: Ferrari AF Corse' } },
        { name: 'model', label: 'Modelo', type: 'text', required: true, admin: { width: '50%', description: 'Ex.: 499 P2' } },
      ],
    },
    {
      name: 'factory',
      label: 'Carro de fábrica',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Desmarque para carros de cliente (ex.: o #83 da AF Corse).' },
    },
    {
      name: 'drivers',
      label: 'Tripulação',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      labels: { singular: 'Piloto', plural: 'Pilotos' },
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', label: 'Nome', type: 'text', required: true, admin: { width: '60%' } },
            { name: 'nationality', label: 'Nacionalidade', type: 'text', admin: { width: '40%', description: 'Ex.: Italiano' } },
          ],
        },
      ],
    },
    {
      // "#50 Ferrari AF Corse (2027)": nome que o painel mostra nas listas e nas escolhas.
      name: 'title',
      type: 'text',
      admin: { hidden: true },
      hooks: {
        beforeChange: [({ siblingData }) => `#${siblingData.number} ${siblingData.team} (${siblingData.season})`],
      },
    },
  ],
}
