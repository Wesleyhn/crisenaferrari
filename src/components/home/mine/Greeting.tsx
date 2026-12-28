import Link from 'next/link'
import HelmetAvatar from '@/components/HelmetAvatar'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import type { Notice } from '@/lib/home-notice'
import type { Fan } from '@/payload-types'

// O alto da home pessoal: quem é você e, se houver, a única coisa que falta fazer agora.
export default function Greeting({ fan, notice }: { fan: Fan; notice: Notice | null }) {
  return (
    <section className="container m-auto px-4 pt-10 pb-8 max-md:pt-6 max-md:pb-6">
      <div className="flex items-center gap-5 max-md:gap-4">
        <Link href="/conta#capacete" prefetch={false} aria-label="Trocar de capacete" className="shrink-0 rounded-full">
          <HelmetAvatar avatar={fan.avatar} className="size-24 max-md:size-16" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-display text-6xl leading-none font-bold break-words text-c1 max-md:text-4xl">Forza, {fan.displayName.split(' ')[0]}!</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-sm text-c5">
            {fan.handle && <span>@{fan.handle}</span>}
            {fan.founderNumber && (
              <Link href="/#prima-ora">
                <PrimaOraBadge number={fan.founderNumber} />
              </Link>
            )}
          </p>
        </div>
      </div>
      {notice && (
        <Link
          href={notice.href}
          className="group mt-6 flex items-center justify-between gap-x-6 gap-y-3 rounded-2xl border border-P4/60 bg-P1/10 p-5 font-sans transition-colors hover:border-P4 max-sm:flex-col max-sm:items-start"
        >
          <span>
            <strong className="block font-medium text-c1">{notice.text}</strong>
            <span className="text-sm text-c5">{notice.detail}</span>
          </span>
          <span className="flex h-11 shrink-0 items-center rounded-xl bg-P4 px-5 text-sm font-medium text-c1 transition-opacity group-hover:opacity-90">{notice.action}</span>
        </Link>
      )}
    </section>
  )
}
