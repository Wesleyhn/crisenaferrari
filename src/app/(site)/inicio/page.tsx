import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import NextRaceCard from '@/components/NextRaceCard'
import SectionNav from '@/components/SectionNav'
import TopDrivers from '@/components/f1/TopDrivers'
import TopTeams from '@/components/f1/TopTeams'
import PartnersSection from '@/components/home/PartnersSection'
import PrimaOraSection from '@/components/home/PrimaOraSection'
import RaceQuiz from '@/components/home/RaceQuiz'
import ForYou from '@/components/home/mine/ForYou'
import Greeting from '@/components/home/mine/Greeting'
import MyDriver from '@/components/home/mine/MyDriver'
import MyPool from '@/components/home/mine/MyPool'
import Paddock from '@/components/home/mine/Paddock'
import RaceWeekend from '@/components/home/mine/RaceWeekend'
import SectionError from '@/components/home/mine/SectionError'
import { BlockSkeleton, DriverSkeleton } from '@/components/home/mine/Skeletons'
import { asDriver } from '@/lib/f1/queries'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { getNotice, getWeekend } from '@/lib/my-home'
import { partnersFor } from '@/lib/x-partners'

export const metadata: Metadata = { robots: { index: false }, alternates: { canonical: '/' } }

const SECTIONS = [
  { id: 'corrida', label: 'Próxima corrida' }, // muda no fim de semana de corrida
  { id: 'piloto', label: 'Seu piloto' },
  { id: 'bolao', label: 'Seu bolão' },
  { id: 'blog', label: 'Para você' },
  { id: 'parceiros', label: 'Parceiros' }, // o id está em PartnersSection
  { id: 'paddock', label: 'No paddock' },
  { id: 'torcida', label: 'Torcida' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'prima-ora', label: 'Prima Ora' }, // o id está em PrimaOraSection
]

// Altura do molde do cartão do fim de semana, em cada fase (RaceWeekend).
const WEEKEND = { before: 'h-[444px] max-lg:h-[799px]', after: 'h-[344px] max-lg:h-[580px] max-md:h-[600px]' }

// Um bloco que busca os próprios dados: o molde enquanto espera, o aviso se falhar.
// Cada um chega quando fica pronto, sem esperar os outros.
function Block({ id, what, skeleton, children }: { id: string; what: string; skeleton?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-20">
      <SectionError what={what}>
        <Suspense fallback={skeleton ?? <BlockSkeleton what={what} />}>{children}</Suspense>
      </SectionError>
    </div>
  )
}

// A home de quem está logado. O endereço é "/": quem traz a pessoa para cá é src/proxy.ts.
// Lê a sessão, então é montada a cada visita (nunca fica em cache compartilhado).
export default async function MyHomePage() {
  const user = await getAuthUser()
  if (!user) redirect('/entrar')
  const fan = await ensureFan(user, 2)
  // O aviso vem junto com a saudação: se chegasse depois, empurraria a página. Sem ele, a home funciona igual.
  const quiet = (what: string) => (err: unknown) => {
    console.error(what, err)
    return null
  }
  const [notice, weekend] = await Promise.all([getNotice(fan).catch(quiet('Aviso da home:')), getWeekend().catch(quiet('Fim de semana:'))])
  const sections = weekend ? SECTIONS.map((s) => (s.id === 'corrida' ? { ...s, label: weekend.phase === 'before' ? 'Fim de semana' : 'Último GP' } : s)) : SECTIONS

  const main = asDriver(fan.favoriteDriver)
  const team = fan.favoriteTeam && typeof fan.favoriteTeam === 'object' ? fan.favoriteTeam : null
  const others = (fan.otherDrivers ?? []).map((d) => asDriver(d)).filter((d) => d !== null)
  const partners = partnersFor([...(main ? [main] : []), ...(team ? [{ lastName: team.name, team }] : []), ...others])

  return (
    <main className="bg-b1">
      <Header still />
      <Greeting fan={fan} notice={notice} />
      <SectionNav items={sections} variant="page" label="Nesta página" />
      <Block
        id="corrida"
        what={weekend ? 'o fim de semana de corrida' : 'a próxima corrida'}
        skeleton={
          <>
            {weekend && <BlockSkeleton what="o fim de semana de corrida" className={WEEKEND[weekend.phase]} />}
            {weekend?.phase !== 'before' && <BlockSkeleton what="a próxima corrida" className="h-44 max-md:h-72" />}
          </>
        }
      >
        {weekend && <RaceWeekend fan={fan} weekend={weekend} />}
        {weekend?.phase !== 'before' && <NextRaceCard />}
      </Block>
      <Block
        id="piloto"
        what="os dados do seu piloto"
        skeleton={main ? <DriverSkeleton avatar={fan.avatar} extras={others.length + (fan.wecCar ? 1 : 0)} /> : <></>}
      >
        <MyDriver fan={fan} />
      </Block>
      <Block id="bolao" what="o seu bolão" skeleton={fan.blocked ? <></> : undefined}>
        <MyPool fan={fan} />
      </Block>
      <Block id="blog" what="os posts" skeleton={<BlockSkeleton what="os posts" className="h-80" />}>
        <ForYou fan={fan} />
      </Block>
      <PartnersSection partners={partners} />
      <Block id="paddock" what="o resumo da temporada" skeleton={<BlockSkeleton what="o resumo da temporada" className="h-[45rem]" />}>
        <Paddock fan={fan} />
      </Block>
      <Block id="torcida" what="os números da torcida" skeleton={<BlockSkeleton what="os números da torcida" className="h-[26rem]" />}>
        <div className="container m-auto px-4">
          <TopDrivers />
          <TopTeams />
        </div>
      </Block>
      <div id="quiz" className="scroll-mt-20">
        <RaceQuiz />
      </div>
      <PrimaOraSection />
      <Footer />
    </main>
  )
}
