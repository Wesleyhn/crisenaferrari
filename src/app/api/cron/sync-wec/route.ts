import config from '@payload-config'
import { getPayload } from 'payload'
import { isCronAuthorized } from '@/lib/cron-auth'
import { syncWec } from '@/lib/wec/sync'

// Robô do WEC, chamado pelo Cron da Vercel uma vez por dia (ver vercel.json).
// As páginas se atualizam sozinhas: cada etapa gravada dispara o hook de revalidação.
export const maxDuration = 120

export async function GET(request: Request) {
  if (!isCronAuthorized(request.headers.get('authorization'))) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const payload = await getPayload({ config })
  const report = await syncWec(payload)

  payload.logger.info({ msg: 'Sincronização do WEC concluída', ...report })
  return Response.json({ ok: true, ...report })
}
