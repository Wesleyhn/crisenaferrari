// Roda o robô do WEC pelo terminal:
//   npm run wec:sync                 → temporada atual, grava no banco (igual ao cron diário)
//   npm run wec:sync -- 2027         → outra temporada
//   npm run wec:sync -- 2027 teste   → só mostra o que gravaria, sem gravar nada
//   npm run wec:sync -- ver 2026 3   → mostra as linhas que o robô montaria para a etapa 3 de 2026
//                                      (direto da OpenWEC, sem precisar da etapa no painel)
import config from '@payload-config'
import { getPayload } from 'payload'
import { buildResultRows, fetchRaceResults, newFerrariCars, syncWec } from '../lib/wec/sync'

const args = process.argv.slice(2)
const numbers = args.filter((arg) => /^\d+$/.test(arg)).map(Number)

if (args.includes('ver')) {
  const [season, round] = numbers
  const found = await fetchRaceResults(season, round)
  if (!found) {
    console.log(`A OpenWEC ainda não tem o resultado da etapa ${round} de ${season}.`)
  } else {
    const rows = buildResultRows(found.results, new Map())
    console.log(`${found.owEvent.name} (${found.race.session_at}) → ${rows.length} linhas`)
    console.table(rows)
    console.log('Carros que o robô cadastraria (se ainda não existirem):')
    console.dir(newFerrariCars(found.results, season, new Map()), { depth: 3 })
  }
  process.exit(0)
}

const payload = await getPayload({ config })
const report = await syncWec(payload, { season: numbers[0], dryRun: args.includes('teste') })
console.log(JSON.stringify(report, null, 2))
process.exit(0)
