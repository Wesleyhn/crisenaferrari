import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import { isCronAuthorized } from '@/lib/cron-auth'
import { syncF1 } from '@/lib/f1/sync'
import { syncTelemetry, type Kind } from '@/lib/telemetry/sync'

// Rota chamada pelo Cron da Vercel uma vez por dia (ver "crons" em vercel.json).
// Route Handler: em vez de uma página, este arquivo responde com JSON.

// Dá até 5 minutos para o robô terminar (o padrão é bem menor).
export const maxDuration = 300

export async function GET(request: Request) {
  if (!isCronAuthorized(request.headers.get('authorization'))) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const payload = await getPayload({ config })
  const report = await syncF1(payload)

  // A telemetria é um extra: se a OpenF1 estiver fora do ar, os resultados acima já estão salvos,
  // e o robô tenta de novo no dia seguinte.
  const extra = (kind: Kind) =>
    syncTelemetry(payload, { kind }).catch((error: unknown) => {
      payload.logger.error({ msg: 'Telemetria não sincronizada', kind, error: String(error) })
      return null
    })
  // Uma depois da outra: as duas dividem o mesmo limite de pedidos por minuto da OpenF1.
  const telemetry = await extra('qualifying')
  const pace = await extra('race')

  // Mudou alguma coisa? Refaz as páginas estáticas do site (calendário, classificação...).
  const changed = Object.keys(report.created).length + Object.keys(report.updated).length + (telemetry?.imported.length ?? 0) + (pace?.imported.length ?? 0) > 0
  if (changed) revalidatePath('/', 'layout')

  payload.logger.info({ msg: 'Sincronização da F1 concluída', ...report, telemetry, pace })
  return Response.json({ ok: true, revalidated: changed, ...report, telemetry, pace })
}
