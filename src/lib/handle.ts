import type { Payload } from 'payload'
import { slugifyPtBr } from './slugify'

// Endereço do perfil público a partir do nome: "Zé da Curva" → "ze-da-curva".
// Já tem dono? Vira "ze-da-curva-2", "-3"... Quem já tem um endereço que serve continua com ele.
export async function pickHandle(p: Payload, fan: { id: number; handle?: string | null }, displayName: string) {
  const base = slugifyPtBr(displayName) || 'torcedor'
  const { docs } = await p.find({
    collection: 'fans',
    where: { handle: { like: base }, id: { not_equals: fan.id } },
    pagination: false,
    depth: 0,
    select: { handle: true },
  })
  const taken = new Set(docs.map((d) => d.handle))
  const fits = (handle: string) => handle === base || (handle.startsWith(`${base}-`) && /^\d+$/.test(handle.slice(base.length + 1)))
  if (fan.handle && fits(fan.handle)) return fan.handle
  let handle = base
  for (let n = 2; taken.has(handle); n++) handle = `${base}-${n}`
  return handle
}
