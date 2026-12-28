import { WEC_CAR_NUMBERS } from '@/lib/avatars'
import type { HomeWec } from '@/lib/home'
import { asCar, eventSummary, findNextWecEvent } from '@/lib/wec/queries'

// Os carros da Ferrari na Hypercar, com o resultado de cada um na última etapa. Usado nas duas homes.
export function ferrariInWec({ events, cars }: HomeWec) {
  const last = events.filter((e) => eventSummary(e).done).at(-1) ?? null

  // Resultado de um carro numa etapa: ligado ao cadastro ou escrito como texto ("#51 Ferrari AF Corse").
  const resultOf = (number: string) => {
    const row = (last?.results ?? []).find(
      (r) => r.carClass === 'hypercar' && (String(asCar(r.car)?.number ?? '') === number || (r.entrant ?? '').startsWith(`#${number} `)),
    )
    if (!row) return null
    return row.position ? `P${row.position}` : 'Abandonou'
  }

  const hypercars = cars.filter((c) => c.carClass !== 'lmgt3')
  const list =
    hypercars.length > 0
      ? hypercars.map((c) => ({ number: String(c.number), line: c.model ?? 'Hypercar', crew: (c.drivers ?? []).map((d) => d.name).join(' · ') }))
      : WEC_CAR_NUMBERS.map((n) => ({ number: n as string, line: 'Ferrari 499P · Hypercar', crew: '' }))

  return { last, next: findNextWecEvent(events), cars: list.map((c) => ({ ...c, result: resultOf(c.number) })) }
}
