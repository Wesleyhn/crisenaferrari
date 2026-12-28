import Header from '@/components/Header'
import { Heartbeat, bar } from '@/components/home/mine/Skeletons'

const card = 'rounded-2xl border border-b4 bg-b1 p-6 lg:p-8'
const input = 'block h-12 rounded-xl border border-b4 bg-b2'

// Molde de Minha conta. A pasta (perfil) não aparece no endereço: ela existe para este molde valer só para
// /conta. Na pasta de cima, ele apareceria também em /conta/senha.
export default function Loading() {
  return (
    <>
      <Header />
      <main className="container m-auto px-4 py-12 max-lg:max-w-2xl">
        <p role="status" className="sr-only">
          Carregando a sua conta…
        </p>
        <div aria-hidden="true">
          <div className="mb-10">
            <span className={`${bar} h-6 w-16`} />
            <span className={`${bar} mt-8 h-4 w-36`} />
            <span className={`${bar} mt-2 h-[72px] w-96 max-w-full max-md:h-12`} />
            <span className={`${bar} mt-4 h-6 w-[32rem] max-w-full max-md:h-12`} />
          </div>
          <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-10">
            {/* celular: a faixa de atalhos */}
            <div className="-mx-4 mb-6 flex gap-2 overflow-hidden border-b border-b4 px-4 py-2 lg:hidden">
              {['w-36', 'w-24', 'w-28'].map((w) => (
                <span key={w} className={`h-11 shrink-0 rounded-full border border-b4 bg-b2 ${w}`} />
              ))}
            </div>
            {/* computador: o menu lateral */}
            <div className="flex flex-col gap-6 max-lg:hidden">
              <div className="flex items-center gap-3">
                <span className={`${bar} size-14 shrink-0 rounded-full!`} />
                <div className="flex-1">
                  <span className={`${bar} h-4 w-28`} />
                  <span className={`${bar} mt-2 h-4 w-24`} />
                </div>
              </div>
              <div className="flex flex-col gap-4 border-l-2 border-b4 px-4 py-2">
                {['w-28', 'w-20', 'w-24', 'w-28', 'w-36', 'w-32', 'w-40', 'w-24'].map((w, i) => (
                  <span key={i} className={`${bar} h-5 ${w}`} />
                ))}
              </div>
            </div>
            <div className="flex max-w-4xl min-w-0 flex-col gap-6">
              <div className={card}>
                <h2 className="font-display text-2xl font-bold text-c1 uppercase">Pilotos e equipe</h2>
                <span className={`${bar} mt-1 h-5 w-64 max-w-full`} />
                <div className="mt-5 flex flex-col gap-2">
                  <span className={`${bar} h-5 w-56`} />
                  <span className={input} />
                  <span className={`${bar} h-4 w-72 max-w-full max-md:h-8`} />
                </div>
                <div className="mt-5">
                  <span className={`${bar} mb-2 h-5 w-64 max-w-full max-md:h-10`} />
                  <div className="grid gap-3 md:grid-cols-3">
                    <span className={input} />
                    <span className={input} />
                    <span className={input} />
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  <span className={`${bar} h-5 w-72 max-w-full max-md:h-10`} />
                  <span className={input} />
                  <span className={`${bar} h-4 w-72 max-w-full max-md:h-12`} />
                </div>
              </div>
              <div className={card}>
                <h2 className="font-display text-2xl font-bold text-c1 uppercase">Capacete</h2>
                <div className="flex h-[607px] items-center justify-center">
                  <Heartbeat className="w-48" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
