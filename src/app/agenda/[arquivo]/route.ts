import { getAgenda } from '@/lib/agenda/feed'
import { AGENDAS, type AgendaKey } from '@/lib/agenda/options'

// /agenda/f1.ics, /agenda/wec.ics...: o endereço que o celular consulta de tempos em tempos.
// Fica pronto no servidor e se refaz a cada hora: mil celulares pedindo não são mil idas ao banco.
export const revalidate = 3600
export const dynamicParams = false // qualquer outro nome responde 404

export const generateStaticParams = () => Object.keys(AGENDAS).map((key) => ({ arquivo: `${key}.ics` }))

export async function GET(_req: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const key = (await params).arquivo.replace(/\.ics$/, '')
  if (!Object.hasOwn(AGENDAS, key)) return new Response('Não encontrado', { status: 404 })
  return new Response(await getAgenda(key as AgendaKey), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `inline; filename="crise-na-ferrari-${key}.ics"` },
  })
}
