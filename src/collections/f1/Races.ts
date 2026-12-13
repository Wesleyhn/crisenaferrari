import type { CollectionConfig } from 'payload'
import { f1Access, f1Group, syncedNote } from './shared'

const sessionTime = (name: string, label: string) => ({
  name,
  label,
  type: 'date' as const,
  admin: { date: { pickerAppearance: 'dayAndTime' as const } },
})

// Tabela "races": um GP por linha (calendário + horários de cada sessão).
export const Races: CollectionConfig = {
  slug: 'races',
  labels: { singular: 'GP', plural: 'GPs' },
  access: f1Access,
  admin: {
    group: f1Group,
    useAsTitle: 'title',
    defaultColumns: ['title', 'round', 'raceStart'],
    description: syncedNote,
  },
  defaultSort: '-raceStart',
  fields: [
    {
      name: 'apiId',
      label: 'ID na API',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Temporada-etapa, ex.: 2026-20.' },
    },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Ex.: 2026-sao-paulo.' } },
    { name: 'season', label: 'Temporada', type: 'number', required: true, index: true },
    { name: 'round', label: 'Etapa', type: 'number', required: true },
    { name: 'name', label: 'Nome', type: 'text', required: true, admin: { description: 'Ex.: GP de São Paulo.' } },
    {
      // "GP do Brasil 2026": o nome se repete todo ano, então o painel mostra
      // este título (com o ano) nas listas e na escolha de GPs de um post.
      name: 'title',
      label: 'Título',
      type: 'text',
      admin: { hidden: true },
      hooks: {
        beforeChange: [({ siblingData, value }) =>
          siblingData.name && siblingData.season ? `${siblingData.name} ${siblingData.season}` : value],
      },
    },
    { name: 'apiName', label: 'Nome na API', type: 'text' },
    { name: 'circuitName', label: 'Circuito', type: 'text' },
    { name: 'locality', label: 'Cidade', type: 'text' },
    { name: 'country', label: 'País', type: 'text' },
    { name: 'hasSprint', label: 'Tem sprint', type: 'checkbox', defaultValue: false },
    { ...sessionTime('raceStart', 'Largada da corrida'), required: true, index: true },
    {
      name: 'sessions',
      label: 'Horários das sessões (UTC)',
      type: 'group',
      fields: [
        sessionTime('fp1', 'Treino livre 1'),
        sessionTime('fp2', 'Treino livre 2'),
        sessionTime('fp3', 'Treino livre 3'),
        sessionTime('sprintQualifying', 'Classificação da sprint'),
        sessionTime('sprint', 'Sprint'),
        sessionTime('qualifying', 'Classificação'),
      ],
    },
    {
      // O robô marca quando baixou os resultados. GPs com resultado já baixado
      // há mais de alguns dias não são consultados de novo (economiza a API).
      name: 'resultsSyncedAt',
      label: 'Resultados baixados em',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
}
