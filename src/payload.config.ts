import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { pt } from '@payloadcms/translations/languages/pt'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Fans } from './collections/Fans'
import { Media } from './collections/Media'
import { Posts } from './collections/Posts'
import { Drivers, DriverStandings, Races, Results, Teams, TeamStandings } from './collections/f1'
import { Users } from './collections/Users'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Configuração central do Payload: painel (/admin), API (/api) e banco de dados.
export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  secret: process.env.PAYLOAD_SECRET || '',

  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Painel Crise na Ferrari' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  i18n: {
    supportedLanguages: { pt },
    fallbackLanguage: 'pt',
  },

  collections: [Posts, Media, Users, Fans, Races, Results, Drivers, Teams, DriverStandings, TeamStandings],
  editor: lexicalEditor(),

  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Mudou uma coleção? Rode `npm run migrate:create` para gerar a migração em src/migrations/.
    // Na Vercel, `npm run ci` aplica as migrações pendentes antes de cada build.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),

  plugins: [
    // Sem o token (no seu computador), as imagens ficam na pasta /media.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Mantém as mesmas colunas no banco com ou sem o token, para as migrações baterem.
      alwaysInsertFields: true,
      // As imagens são públicas: o endereço aponta direto para a CDN do Blob
      // (*.public.blob.vercel-storage.com), sem passar por /api/media/file no site.
      collections: { media: { disablePayloadAccessControl: true } },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],

  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
