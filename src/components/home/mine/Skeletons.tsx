import HelmetAvatar from '@/components/HelmetAvatar'

// Moldes: a forma dos cartões enquanto os dados não chegam. As medidas são as dos cartões de verdade
// (MyDriver e MyPool), para a página não pular na troca. Mudou um cartão? Mude o molde junto.

const POOL = 'h-[362px] max-lg:h-[646px]' // MyPool, no caso mais comum: ainda sem palpite
export const bar = 'block rounded bg-b3 motion-safe:animate-pulse'

// O batimento da marca. pathLength=1 faz o traço ser medido de 0 a 1, qualquer que seja o desenho.
export const Heartbeat = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 240 40" fill="none" className={className} aria-hidden="true">
    <path d="M0 20h70l8-8 8 8h14l8-18 12 36 10-26 6 8h104" stroke="var(--color-b4)" strokeWidth="2" strokeLinejoin="round" />
    <path
      d="M0 20h70l8-8 8 8h14l8-18 12 36 10-26 6 8h104"
      stroke="var(--color-P4)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="0.25 0.75"
      className="motion-safe:animate-heartbeat"
    />
  </svg>
)

export function DriverSkeleton({ avatar, extras = 0 }: { avatar?: string | null; extras?: number }) {
  return (
    <section className="container m-auto mb-12 px-4" role="status">
      <span className="sr-only">Carregando os dados do seu piloto…</span>
      <div className="overflow-hidden rounded-2xl border border-b4 bg-b2" style={{ borderTopWidth: 4 }} aria-hidden="true">
        <div className="flex items-stretch gap-6 max-md:flex-col max-md:gap-0">
          <div className="flex aspect-square w-56 shrink-0 flex-col items-center justify-center gap-4 bg-b3/40 max-md:max-h-64 max-md:w-full">
            <HelmetAvatar avatar={avatar} className="size-24 motion-safe:animate-pulse" />
            <Heartbeat className="w-36" />
          </div>
          <div className="flex flex-1 flex-col justify-center gap-4 p-6 max-md:pt-4">
            <div>
              <span className={`${bar} h-7 w-32`} />
              <span className={`${bar} mt-1 h-8 w-28`} />
              <span className={`${bar} mt-1 h-11 w-56 max-md:h-8`} />
              <span className={`${bar} mt-2 h-4 w-24`} />
            </div>
            <div className="grid grid-cols-4 gap-3 max-md:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="block h-[62px] rounded-xl border border-b4 bg-b1" />
              ))}
            </div>
            <span className={`${bar} h-5 w-64 max-w-full max-md:h-12`} />
          </div>
        </div>
      </div>
      {extras > 0 && (
        <div className="mt-3 flex flex-wrap gap-3" aria-hidden="true">
          <span className="w-full">
            <span className={`${bar} h-4 w-40`} />
          </span>
          {Array.from({ length: extras }, (_, i) => (
            <span key={i} className="h-[62px] min-w-52 flex-1 rounded-xl border border-b4 bg-b2" />
          ))}
        </div>
      )}
    </section>
  )
}

export function BlockSkeleton({ what, className = POOL }: { what: string; className?: string }) {
  return (
    <section className="container m-auto mb-12 px-4" role="status">
      <span className="sr-only">Carregando {what}…</span>
      <div className={`flex items-center justify-center rounded-2xl border border-b4 bg-b2 ${className}`} aria-hidden="true">
        <Heartbeat className="w-48" />
      </div>
    </section>
  )
}
