import Link from 'next/link'
import HelmetAvatar from '@/components/HelmetAvatar'
import { AVATARS } from '@/lib/avatars'
import { MAX_DRIVERS } from '@/lib/fan-limits'

// Para quem não entrou: mostra o que a conta dá, com uma prévia apagada do card do piloto.
const PREVIEW = ['Campeonato', 'Pontos', 'Vitórias', 'Pódios']
const PERKS = [
  'Posição, pontos, vitórias e pódios do seu piloto, aqui na home',
  `Até ${MAX_DRIVERS} pilotos e o seu carro da Ferrari no WEC`,
  'O capacete do seu piloto como avatar e, se quiser, os posts por e-mail',
]

export default function GuestInvite() {
  return (
    <section className="fade-in container m-auto mb-12 px-4" aria-labelledby="convite-conta">
      <div className="overflow-hidden rounded-2xl border border-b4 border-t-P4 bg-b2" style={{ borderTopWidth: 4 }}>
        <div className="flex items-stretch gap-6 max-md:flex-col max-md:gap-0">
          {/* Prévia: os capacetes e um card de piloto "embaçado" */}
          <div className="relative flex w-72 shrink-0 flex-col justify-center gap-4 bg-gradient-to-b from-P1/30 to-transparent p-6 max-md:w-full">
            <div className="flex -space-x-3" aria-hidden="true">
              {Object.keys(AVATARS)
                .slice(0, 5)
                .map((key) => (
                  <HelmetAvatar key={key} avatar={key} className="size-12 rounded-full ring-2 ring-b2" />
                ))}
            </div>
            <dl className="grid grid-cols-2 gap-2 select-none" aria-hidden="true">
              {PREVIEW.map((label) => (
                <div key={label} className="rounded-xl border border-b4 bg-b1 px-3 py-2">
                  <dt className="font-sans text-[10px] tracking-wider text-c5 uppercase">{label}</dt>
                  <dd className="font-mono text-lg text-c1 blur-[5px]">{label === 'Campeonato' ? 'P1' : '88'}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-1 flex-col justify-center gap-4 p-6 max-md:pt-2">
            <div>
              <span className="font-sans text-xs tracking-widest text-c5 uppercase">Conta de torcedor · grátis</span>
              <h2 id="convite-conta" className="mt-1 font-display text-4xl leading-none font-bold text-c1 uppercase max-md:text-3xl">
                Acompanhe o seu piloto aqui
              </h2>
            </div>
            <ul className="flex flex-col gap-2 font-sans text-sm text-c5">
              {PERKS.map((perk) => (
                <li key={perk} className="flex gap-2">
                  <span className="text-P4" aria-hidden="true">
                    ✓
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-4 font-sans text-sm">
              <Link
                href="/entrar?modo=criar"
                className="flex h-11 items-center rounded-xl bg-P4 px-5 font-medium text-c1 transition-opacity hover:opacity-90"
              >
                Criar conta grátis
              </Link>
              <Link href="/entrar" className="text-c5 underline transition-colors hover:text-c1">
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
