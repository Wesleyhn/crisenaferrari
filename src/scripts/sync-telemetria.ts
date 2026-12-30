// Roda o robô da telemetria pelo terminal:
//   npm run f1:telemetria                 → o GP mais recente que falta (igual ao robô diário)
//   npm run f1:telemetria -- 5            → até 5 GPs que faltam (cerca de 1 minuto cada)
//   npm run f1:telemetria -- 2026-italia  → refaz um GP
import config from '@payload-config'
import { getPayload } from 'payload'
import { syncTelemetry } from '../lib/telemetry/sync'

const args = process.argv.slice(2)
const slug = args.find((arg) => /^\d{4}-\D/.test(arg))
const limit = Number(args.find((arg) => /^\d{1,2}$/.test(arg)) ?? 1)

const payload = await getPayload({ config })
console.log(JSON.stringify(await syncTelemetry(payload, { slug, limit }), null, 2))
process.exit(0)
