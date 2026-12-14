import Link from 'next/link'
import { countryFlag, nationalityFlag } from '@/lib/f1/format'
import type { Post } from '@/payload-types'

// "Neste post": links para as páginas dos pilotos, GPs e etapas do WEC marcados no post.
// Com depth: 1 as relações chegam como objeto; se vier só o id, o item é ignorado.
export default function PostTopics({ post, className = '' }: { post: Post; className?: string }) {
  const drivers = (post.drivers ?? []).filter((d) => typeof d === 'object')
  const races = (post.races ?? []).filter((r) => typeof r === 'object')
  const wecEvents = (post.wecEvents ?? []).filter((e) => typeof e === 'object')
  if (drivers.length === 0 && races.length === 0 && wecEvents.length === 0) return null

  const chip =
    'flex items-center gap-2 rounded-full border border-b4 bg-b2 px-4 py-2 font-sans text-sm text-c1 transition-colors hover:border-P1 hover:bg-b3'

  return (
    <nav aria-label="Assuntos do post" className={className}>
      <span className="font-sans text-xs tracking-widest text-c5 uppercase">Neste post</span>
      <ul className="mt-3 flex flex-wrap gap-2">
        {races.map((race) => (
          <li key={`race-${race.id}`}>
            <Link href={`/gp/${race.slug}`} className={chip}>
              <span aria-hidden="true">{countryFlag(race.country)}</span>
              {race.title ?? race.name}
            </Link>
          </li>
        ))}
        {wecEvents.map((event) => (
          <li key={`wec-${event.id}`}>
            <Link href={`/wec/${event.slug}`} className={chip}>
              <span aria-hidden="true">{countryFlag(event.country)}</span>
              {event.title ?? event.name}
            </Link>
          </li>
        ))}
        {drivers.map((driver) => (
          <li key={`driver-${driver.id}`}>
            <Link href={`/pilotos/${driver.slug}`} className={chip}>
              <span aria-hidden="true">{nationalityFlag(driver.nationality)}</span>
              {driver.fullName}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
