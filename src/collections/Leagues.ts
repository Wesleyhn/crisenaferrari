import type { CollectionConfig } from 'payload'
import { isAdmin, loggedIn } from '../access'
import { cleanLeagueName, leagueNameProblem } from '../lib/leagues/rules'

// Ligas do bolão: grupos de amigos com a própria classificação. Só o site cria (src/lib/leagues/db.ts).
// No painel, os ADMs podem trocar um nome ofensivo ou apagar a liga.
export const Leagues: CollectionConfig = {
  slug: 'leagues',
  labels: { singular: 'Liga', plural: 'Ligas' },
  admin: {
    group: 'Comunidade',
    useAsTitle: 'name',
    defaultColumns: ['name', 'members', 'owner', 'createdAt'],
    description: 'Ligas do bolão, criadas pelos torcedores. Apagar uma liga não apaga palpites nem pontos de ninguém.',
  },
  access: { read: loggedIn, create: () => false, update: isAdmin, delete: isAdmin },
  hooks: {
    beforeDelete: [
      async ({ req, id }) => {
        await req.payload.delete({ collection: 'league-members', where: { league: { equals: id } }, req })
      },
    ],
  },
  fields: [
    {
      name: 'name',
      label: 'Nome',
      type: 'text',
      required: true,
      hooks: { beforeValidate: [({ value }) => (value === undefined ? undefined : cleanLeagueName(value))] },
      validate: (value: unknown) => leagueNameProblem(String(value ?? '')) ?? true,
    },
    // O código é a chave de entrada da liga: nem a equipe vê.
    { name: 'code', type: 'text', required: true, unique: true, index: true, access: { read: () => false, update: () => false }, admin: { hidden: true } },
    {
      name: 'owner',
      label: 'Quem cuida',
      type: 'relationship',
      relationTo: 'fans',
      required: true,
      index: true,
      access: { update: () => false },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'members',
      label: 'Pessoas',
      type: 'number',
      virtual: true,
      admin: { position: 'sidebar', readOnly: true },
      hooks: {
        // Só no painel: o site conta de outro jeito.
        afterRead: [
          async ({ req, data }) =>
            req.user && data?.id ? (await req.payload.count({ collection: 'league-members', where: { league: { equals: data.id } }, req })).totalDocs : undefined,
        ],
      },
    },
  ],
}

// Quem está em qual liga. Só o site lê e grava.
export const LeagueMembers: CollectionConfig = {
  slug: 'league-members',
  labels: { singular: 'Membro de liga', plural: 'Membros de ligas' },
  admin: { hidden: true },
  access: { read: () => false, create: () => false, update: () => false, delete: () => false },
  indexes: [{ fields: ['league', 'fan'], unique: true }], // o banco garante: cada pessoa entra uma vez
  fields: [
    { name: 'league', type: 'relationship', relationTo: 'leagues', required: true, index: true },
    { name: 'fan', type: 'relationship', relationTo: 'fans', required: true, index: true },
  ],
}
