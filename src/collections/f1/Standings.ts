import type { CollectionConfig } from 'payload'
import { f1Access, f1Group, syncedNote } from './shared'

// Classificação do campeonato, como a API publica (já considera punições e
// critérios de desempate). Uma linha por piloto/equipe por temporada:
// o robô atualiza a mesma linha depois de cada GP.
const common = [
  { name: 'season', label: 'Temporada', type: 'number' as const, required: true, index: true },
  { name: 'afterRound', label: 'Após a etapa', type: 'number' as const, required: true },
  { name: 'position', label: 'Posição', type: 'number' as const, required: true },
  { name: 'points', label: 'Pontos', type: 'number' as const, required: true },
  { name: 'wins', label: 'Vitórias', type: 'number' as const, required: true, defaultValue: 0 },
]

export const DriverStandings: CollectionConfig = {
  slug: 'driver-standings',
  labels: { singular: 'Classificação de piloto', plural: 'Classificação de pilotos' },
  access: f1Access,
  admin: {
    group: f1Group,
    useAsTitle: 'apiId',
    defaultColumns: ['position', 'driver', 'team', 'points', 'season'],
    description: syncedNote,
  },
  defaultSort: 'position',
  fields: [
    { name: 'apiId', label: 'ID', type: 'text', required: true, unique: true, index: true },
    ...common,
    { name: 'driver', label: 'Piloto', type: 'relationship', relationTo: 'drivers', required: true },
    { name: 'team', label: 'Equipe', type: 'relationship', relationTo: 'teams' },
  ],
}

export const TeamStandings: CollectionConfig = {
  slug: 'team-standings',
  labels: { singular: 'Classificação de equipe', plural: 'Classificação de equipes' },
  access: f1Access,
  admin: {
    group: f1Group,
    useAsTitle: 'apiId',
    defaultColumns: ['position', 'team', 'points', 'season'],
    description: syncedNote,
  },
  defaultSort: 'position',
  fields: [
    { name: 'apiId', label: 'ID', type: 'text', required: true, unique: true, index: true },
    ...common,
    { name: 'team', label: 'Equipe', type: 'relationship', relationTo: 'teams', required: true },
  ],
}
