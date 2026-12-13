import type { CollectionConfig } from 'payload'
import { f1Access, f1Group, syncedNote } from './shared'

// Tabela "results": uma linha por piloto em cada corrida (ou sprint).
// É a tabela "do meio" que liga GP, piloto e equipe: três chaves estrangeiras.
export const Results: CollectionConfig = {
  slug: 'results',
  labels: { singular: 'Resultado', plural: 'Resultados' },
  access: f1Access,
  admin: {
    group: f1Group,
    useAsTitle: 'apiId',
    defaultColumns: ['race', 'type', 'position', 'driver', 'team', 'points'],
    description: syncedNote,
  },
  defaultSort: 'position',
  fields: [
    {
      name: 'apiId',
      label: 'ID',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Temporada-etapa-tipo-piloto, ex.: 2026-20-race-leclerc.' },
    },
    { name: 'race', label: 'GP', type: 'relationship', relationTo: 'races', required: true, index: true },
    { name: 'driver', label: 'Piloto', type: 'relationship', relationTo: 'drivers', required: true, index: true },
    { name: 'team', label: 'Equipe', type: 'relationship', relationTo: 'teams', required: true, index: true },
    {
      name: 'type',
      label: 'Tipo',
      type: 'select',
      required: true,
      options: [
        { label: 'Corrida', value: 'race' },
        { label: 'Sprint', value: 'sprint' },
      ],
    },
    {
      name: 'position',
      label: 'Posição',
      type: 'number',
      admin: { description: 'Posição final; pode ficar vazia se o piloto foi desclassificado.' },
    },
    { name: 'positionText', label: 'Posição (texto)', type: 'text', admin: { description: '"R" = abandonou, "D" = desclassificado.' } },
    { name: 'points', label: 'Pontos', type: 'number', required: true, defaultValue: 0 },
    { name: 'grid', label: 'Largou em', type: 'number' },
    { name: 'laps', label: 'Voltas', type: 'number' },
    { name: 'status', label: 'Situação', type: 'text', admin: { description: 'Ex.: Finished, +1 Lap, Engine.' } },
    { name: 'time', label: 'Tempo', type: 'text' },
    { name: 'fastestLapRank', label: 'Ranking da volta mais rápida', type: 'number' },
    { name: 'fastestLapTime', label: 'Volta mais rápida', type: 'text' },
  ],
}
