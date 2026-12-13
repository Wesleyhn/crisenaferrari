import { timingSafeEqual } from 'node:crypto'
import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import { syncF1 } from '@/lib/f1/sync'

// Rota chamada pelo Cron da Vercel uma vez por dia (ver "crons" em vercel.json).
// Route Handler: em vez de uma página, este arquivo responde com JSON.

// Dá até 5 minutos para o robô terminar (o padrão é bem menor).
export const maxDuration = 300

export async function GET(request: Request) {
  // Só quem tem a chave secreta pode disparar o robô. A Vercel envia
  // "Authorization: Bearer <CRON_SECRET>" sozinha em cada execução do cron.
  if (!isAuthorized(request.headers.get('authorization'))) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const payload = await getPayload({ config })
  const report = await syncF1(payload)

  // Mudou alguma coisa? Refaz as páginas estáticas do site (calendário, classificação...).
  const changed = Object.keys(report.created).length + Object.keys(report.updated).length > 0
  if (changed) revalidatePath('/', 'layout')

  payload.logger.info({ msg: 'Sincronização da F1 concluída', ...report })
  return Response.json({ ok: true, revalidated: changed, ...report })
}

// Compara em "tempo constante": uma comparação comum (===) termina mais cedo no
// primeiro caractere diferente, e isso pode ser medido para adivinhar a chave.
function isAuthorized(header: string | null) {
  const secret = process.env.CRON_SECRET
  if (!secret || !header) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(header)
  return expected.length === received.length && timingSafeEqual(expected, received)
}
