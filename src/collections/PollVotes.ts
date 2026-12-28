import type { CollectionConfig } from 'payload'

// Votos das enquetes dos posts. Só o site grava (src/lib/poll/db.ts).
// Ninguém lê pelo painel nem pela API, nem a equipe: o voto é secreto, e só as somas aparecem no post.
export const PollVotes: CollectionConfig = {
  slug: 'poll-votes',
  labels: { singular: 'Voto', plural: 'Votos' },
  admin: { hidden: true },
  access: { read: () => false, create: () => false, update: () => false, delete: () => false },
  indexes: [{ fields: ['post', 'fan'], unique: true }], // o banco garante: um por torcedor em cada enquete
  fields: [
    { name: 'post', type: 'relationship', relationTo: 'posts', required: true, index: true },
    { name: 'fan', type: 'relationship', relationTo: 'fans', required: true, index: true },
    { name: 'option', type: 'text', required: true }, // o id da resposta (linha de "Respostas" no post), e não o texto
  ],
}
