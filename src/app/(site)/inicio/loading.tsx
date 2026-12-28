import Header from '@/components/Header'
import { BlockSkeleton, DriverSkeleton } from '@/components/home/mine/Skeletons'

// Aparece na hora em que a pessoa abre a home, enquanto o servidor busca o perfil dela.
export default function Loading() {
  return (
    <main className="bg-b1">
      <Header />
      <div className="container m-auto flex items-center gap-5 px-4 pt-10 pb-8 max-md:gap-4 max-md:pt-6 max-md:pb-6" aria-hidden="true">
        <span className="size-24 shrink-0 rounded-full bg-b3 motion-safe:animate-pulse max-md:size-16" />
        <span className="h-14 w-80 max-w-full rounded bg-b3 motion-safe:animate-pulse max-md:h-9" />
      </div>
      <DriverSkeleton />
      <BlockSkeleton what="o seu bolão" />
    </main>
  )
}
