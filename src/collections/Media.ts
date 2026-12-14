import type { CollectionConfig } from 'payload'
import { loggedIn } from '../access'

// Imagens enviadas pelo painel (capas e fotos dos posts).
// Em produção vão para o Vercel Blob (ver plugins em payload.config.ts);
// em desenvolvimento ficam na pasta /media do projeto.
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagem', plural: 'Imagens' },
  admin: { group: 'Blog' },
  access: {
    read: () => true, // imagens são públicas
    create: loggedIn,
    update: loggedIn,
    delete: loggedIn,
  },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      admin: {
        description: 'Descreva a imagem para quem usa leitor de tela. Ex.: "Leclerc no pódio de Monza".',
      },
    },
  ],
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*'],
    // Versões menores geradas no upload, usadas na listagem e no compartilhamento.
    imageSizes: [
      { name: 'card', width: 768 },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
}
