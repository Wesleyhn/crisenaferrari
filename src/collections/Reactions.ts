import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'
import { REACTIONS } from '../lib/reactions/kinds'

// Reações dos posts (Forza, Crise, Burrada). Só o site grava (src/lib/reactions/db.ts).
// Fora do menu do painel: ninguém precisa ver quem reagiu com o quê, só os totais, que estão no post.
export const Reactions: CollectionConfig = {
  slug: 'reactions',
  labels: { singular: 'Reação', plural: 'Reações' },
  admin: { hidden: true },
  access: { read: isAdmin, create: () => false, update: () => false, delete: () => false },
  indexes: [{ fields: ['post', 'fan'], unique: true }], // o banco garante: uma por torcedor em cada post
  fields: [
    { name: 'post', type: 'relationship', relationTo: 'posts', required: true, index: true },
    { name: 'fan', type: 'relationship', relationTo: 'fans', required: true, index: true },
    { name: 'kind', type: 'select', required: true, options: [...REACTIONS] },
  ],
}
