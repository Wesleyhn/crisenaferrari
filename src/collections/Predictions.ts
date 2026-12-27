import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'
import { LAST_POSITION } from '../lib/pool/score'

// Bolão: um palpite por torcedor em cada GP. Quem grava é o site (src/lib/pool/save.ts).
// Os pontos não ficam aqui: são calculados com o resultado oficial (src/lib/pool/score.ts).
export const Predictions: CollectionConfig = {
  slug: 'predictions',
  labels: { singular: 'Palpite', plural: 'Bolão' },
  admin: {
    group: 'Comunidade',
    defaultColumns: ['fan', 'race', 'first', 'second', 'third', 'pole', 'updatedAt'],
    description: 'Palpites do bolão. Só aparecem depois da largada: os ADMs também jogam, então ninguém espia antes.',
  },
  // Trava no banco: impossível ter dois palpites da mesma pessoa no mesmo GP,
  // mesmo com dois cliques ao mesmo tempo.
  indexes: [{ fields: ['fan', 'race'], unique: true }],
  access: {
    read: ({ req: { user } }) => (user ? { 'race.raceStart': { less_than: new Date().toISOString() } } : false),
    create: () => false,
    update: () => false, // nem ADM muda palpite de ninguém
    delete: isAdmin,
  },
  fields: [
    { name: 'fan', label: 'Torcedor', type: 'relationship', relationTo: 'fans', required: true, index: true },
    { name: 'race', label: 'GP', type: 'relationship', relationTo: 'races', required: true, index: true },
    { name: 'first', label: '1º lugar', type: 'relationship', relationTo: 'drivers', required: true },
    { name: 'second', label: '2º lugar', type: 'relationship', relationTo: 'drivers', required: true },
    { name: 'third', label: '3º lugar', type: 'relationship', relationTo: 'drivers', required: true },
    { name: 'pole', label: 'Larga em 1º', type: 'relationship', relationTo: 'drivers', required: true },
    {
      name: 'ferrariBest',
      label: 'Melhor Ferrari',
      type: 'number',
      required: true,
      min: 0,
      max: LAST_POSITION,
      admin: { description: '0 = não termina a corrida.' },
    },
    // Quem é cada uma. Vazio nos palpites feitos antes de o formulário pedir o nome.
    { name: 'ferrariBestDriver', label: 'Quem é a melhor Ferrari', type: 'relationship', relationTo: 'drivers' },
    { name: 'ferrariOther', label: 'Outra Ferrari', type: 'number', required: true, min: 0, max: LAST_POSITION },
    { name: 'ferrariOtherDriver', label: 'Quem é a outra Ferrari', type: 'relationship', relationTo: 'drivers' },
  ],
}
