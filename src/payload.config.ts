import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { pt } from '@payloadcms/translations/languages/pt'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Comments } from './collections/Comments'
import { Fans } from './collections/Fans'
import { LeagueMembers, Leagues } from './collections/Leagues'
import { Media } from './collections/Media'
import { PartnerClaims, Partners } from './collections/Partners'
import { Posts } from './collections/Posts'
import { Predictions } from './collections/Predictions'
import { PollVotes } from './collections/PollVotes'
import { Reactions } from './collections/Reactions'
import { Drivers, DriverStandings, RacePaces, Races, Results, Teams, TeamStandings, TelemetryLaps } from './collections/f1'
import { Users } from './collections/Users'
import { WecCars, WecEvents } from './collections/wec'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Configuração central do Payload: painel (/admin), API (/api) e banco de dados.
export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  secret: process.env.PAYLOAD_SECRET || '',

  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' · Painel Crise na Ferrari',
      // Sem imagem de pré-visualização para links do /admin (painel interno, ninguém compartilha).
      // A imagem automática do Payload tentava desenhar o ícone personalizado e quebrava.
      defaultOGImageType: 'off',
    },
    importMap: { baseDir: path.resolve(dirname) },
    // Números da comunidade, do blog e do robô da F1 no topo da página inicial do painel.
    components: {
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
      // Atalhos no topo do menu lateral (Visão geral, Novo post, Ver o site).
      beforeNavLinks: ['/components/admin/NavShortcuts#NavShortcuts'],
      // Barra de atalhos no rodapé, só no celular e no iPad (aparece em todas as telas).
      header: ['/components/admin/MobileBar#MobileBar'],
      // Marca do site no lugar do logo do Payload (tela de login e topo do painel).
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
    },
  },
  i18n: {
    supportedLanguages: { pt },
    fallbackLanguage: 'pt',
  },

  // A ordem aqui é a ordem do menu lateral: Blog → Comunidade → Dados da F1 → Dados do WEC → Equipe do site.
  collections: [Posts, Media, Fans, Comments, Reactions, PollVotes, Predictions, Leagues, LeagueMembers, Partners, PartnerClaims, Races, Results, Drivers, Teams, DriverStandings, TeamStandings, TelemetryLaps, RacePaces, WecEvents, WecCars, Users],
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
