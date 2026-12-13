// Roda o robô pelo terminal:
//   npm run f1:sync                → temporada atual, só GPs recentes (igual ao cron diário)
//   npm run f1:sync -- full        → temporada atual, todos os resultados (carga inicial)
//   npm run f1:sync -- 2025 full   → outra temporada
// (sem "--" na frente de "full": o `payload run` engole opções que começam com "--")
import config from '@payload-config'
import { getPayload } from 'payload'
import { syncF1 } from '../lib/f1/sync'

const args = process.argv.slice(2)
const seasonArg = args.find((arg) => /^\d{4}$/.test(arg))

const payload = await getPayload({ config })
const report = await syncF1(payload, {
  season: seasonArg ? Number(seasonArg) : 'current',
  full: args.includes('full'),
})
console.log(JSON.stringify(report, null, 2))
process.exit(0)
