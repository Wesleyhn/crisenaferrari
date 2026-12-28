import Header from '@/components/Header'
import { Heartbeat, bar } from '@/components/home/mine/Skeletons'
import PageIntro from '@/components/PageIntro'
import { MAX_POINTS } from '@/lib/pool/score'

const card = 'rounded-2xl border border-b4 bg-b2 p-6 max-md:p-4'
const Field = ({ className = '' }: { className?: string }) => (
  <span className={`flex flex-col gap-1 ${className}`}>
    <span className={`${bar} h-4 w-16`} />
    <span className="h-12 rounded-xl border border-b4 bg-b1" />
  </span>
)

// Molde do bolão: a mesma forma da página para quem já pode palpitar, o caso mais comum.
export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow="Temporada" title="Bolão.">
          Palpite no pódio, em quem larga em 1º e em onde chegam as Ferraris. Até {MAX_POINTS} pontos por GP.
        </PageIntro>
        <p role="status" className="sr-only">
          Carregando o bolão…
        </p>
        <div className="grid items-start gap-10 lg:grid-cols-[3fr_2fr]" aria-hidden="true">
          <div className="flex min-w-0 flex-col gap-10">
            <div className={card}>
              <span className={`${bar} h-10 w-64 max-w-full max-md:h-9`} />
              <span className={`${bar} mt-1 mb-6 h-5 w-80 max-w-full max-md:h-10`} />
              <span className="mb-6 flex h-[82px] items-center justify-center max-md:h-[106px] rounded-xl border border-b4 bg-b1">
                <Heartbeat className="w-36" />
              </span>
              <div className="flex flex-col gap-6">
                <div>
                  <span className={`${bar} mb-2 h-5 w-14`} />
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field />
                    <Field />
                    <Field />
                  </div>
                </div>
                <div>
                  <span className={`${bar} mb-2 h-5 w-16`} />
                  <Field />
                </div>
                <div>
                  <span className={`${bar} mb-2 h-5 w-44`} />
                  <div className="grid grid-cols-2 gap-3">
                    <Field />
                    <Field />
                  </div>
                </div>
                <span className={`${bar} h-12 rounded-xl!`} />
                <span className="h-5" />
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-10">
            <div className={`${card} flex h-[437px] items-center justify-center`}>
              <Heartbeat className="w-48" />
            </div>
            <div className={`${card} h-80`} />
          </div>
        </div>
      </main>
    </div>
  )
}
