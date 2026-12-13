import type { CollectionConfig } from 'payload'
import { f1Access, f1Group, syncedNote } from './shared'

// Tabela "teams" no Postgres: uma linha por equipe.
export const Teams: CollectionConfig = {
  slug: 'teams',
  labels: { singular: 'Equipe', plural: 'Equipes' },
  access: f1Access,
  admin: { group: f1Group, useAsTitle: 'name', defaultColumns: ['name', 'slug', 'color'], description: syncedNote },
  defaultSort: 'name',
  fields: [
    {
      // Chave que liga ao registro da API ("ferrari", "red_bull"). `unique` cria um índice
      // único no banco: é ele que impede o robô de duplicar uma equipe.
      name: 'apiId',
      label: 'ID na API',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { description: 'Usado na URL.' } },
    { name: 'name', label: 'Nome', type: 'text', required: true },
    { name: 'nationality', label: 'Nacionalidade', type: 'text' },
    {
      name: 'color',
      label: 'Cor',
      type: 'text',
      admin: { description: 'Hexadecimal sem #, vindo da OpenF1 (ex.: E8002D).' },
    },
  ],
}
