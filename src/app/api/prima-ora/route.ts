import { NextResponse } from 'next/server'
import { payload } from '@/lib/payload'
import { getFounders } from '@/lib/prima-ora-db'

export type PrimaOraResponse = Awaited<ReturnType<typeof getFounders>>

// Quem aparece na seção Prima Ora da home. A resposta é igual para todo mundo, então a CDN guarda
// por 1 minuto: mil visitas viram uma consulta ao banco, e quem deixa de aparecer some logo.
export const dynamic = 'force-dynamic'

export async function GET() {
  const data: PrimaOraResponse = await getFounders(await payload())
  return NextResponse.json(data, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60' } })
}
