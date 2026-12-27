import Image from 'next/image'

const QUIZ_URL = 'https://race-quiz-beta.netlify.app'

// Race Quiz: jogo do ADM do perfil Haas BR, nosso parceiro. O jogo e a arte ficam no site dele;
// se o endereço mudar, troque aqui e em next.config.ts (remotePatterns).
export default function RaceQuiz() {
  return (
    <section aria-labelledby="race-quiz" className="fade-in container m-auto mb-12 px-4">
      <a
        href={QUIZ_URL}
        target="_blank"
        rel="noreferrer"
        className="group grid overflow-hidden rounded-2xl border border-b4 bg-b2 transition-colors hover:border-c5 md:grid-cols-2"
      >
        <span className="relative block aspect-[1200/630] bg-b3">
          <Image
            src={`${QUIZ_URL}/img/og-race-quiz-por-do-sol.png`}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </span>
        <span className="flex flex-col justify-center gap-3 p-6 max-md:p-5 lg:p-10">
          <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
            <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
            Parceria com o perfil Haas BR
          </span>
          <h2 id="race-quiz" className="font-display text-5xl font-bold text-c1 max-md:text-4xl">
            Race Quiz
          </h2>
          <span className="font-sans text-sm leading-relaxed text-c5">
            Quanto você sabe de F1? Cada acerto é uma ultrapassagem, cada erro quebra uma peça do carro. O jogo foi
            criado pelo ADM do perfil Haas BR.
          </span>
          <span className="mt-2 flex h-11 items-center gap-2 self-start rounded-xl bg-P4 px-5 font-sans text-sm font-medium text-c1 transition-opacity group-hover:opacity-90">
            Jogar agora <span aria-hidden="true">↗</span>
            <span className="sr-only">(abre em outro site)</span>
          </span>
        </span>
      </a>
    </section>
  )
}
