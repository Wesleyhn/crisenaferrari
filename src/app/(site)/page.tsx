import { readdirSync } from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import Footer from '@/components/Footer'
import MyDriverCard from '@/components/f1/MyDriverCard'
import TopDrivers from '@/components/f1/TopDrivers'
import TopTeams from '@/components/f1/TopTeams'
import GroupLink from '@/components/GroupLink'
import Header from '@/components/Header'
import ImageCarousel, { type Slide } from '@/components/ImageCarousel'
import NextRaceCard from '@/components/NextRaceCard'
import PostsSection from '@/components/PostsSection'
import SectionNav from '@/components/SectionNav'
import LastRace from '@/components/home/LastRace'
import PoolCard from '@/components/home/PoolCard'
import PrimaOraSection from '@/components/home/PrimaOraSection'
import OurDrivers from '@/components/home/OurDrivers'
import RaceQuiz from '@/components/home/RaceQuiz'
import SeasonSnapshot from '@/components/home/SeasonSnapshot'
import UpcomingRaces from '@/components/home/UpcomingRaces'
import WecBlock from '@/components/home/WecBlock'
import { getHomeF1, getHomeWec } from '@/lib/home'
import { getRecentPosts } from '@/lib/payload'

// Server Component: roda no servidor (aqui, na hora do build), então pode ler arquivos do disco.
// Para trocar as fotos do carrossel, basta adicionar/remover arquivos em public/carrossel/.
// A ordem segue o nome do arquivo (01-, 02-...) e o texto alternativo vem do nome:
// "02-podio-monza.jpg" → "podio monza"
function getSlides(): Slide[] {
  const dir = path.join(process.cwd(), 'public', 'carrossel')
  return readdirSync(dir)
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
    .sort((a, b) => a.localeCompare(b))
    .map((file) => ({
      src: `/carrossel/${file}`,
      alt: file
        .replace(/\.[^.]+$/, '')
        .replace(/^\d+[-_ ]*/, '')
        .replace(/[-_]+/g, ' '),
    }))
}

// Os atalhos do guia, na ordem da página. Cada id é o de um <Block> (o Prima Ora já tem o dele).
const SECTIONS = [
  { id: 'corrida', label: 'Próxima corrida' },
  { id: 'piloto', label: 'Seu piloto' },
  { id: 'parceiros', label: 'Parceiros' }, // só para quem está logado e tem perfil para ver (MyDriverCard)
  { id: 'torcida', label: 'Torcida' },
  { id: 'prima-ora', label: 'Prima Ora' },
  { id: 'bolao', label: 'Bolão' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'resultado', label: 'Resultado' },
  { id: 'campeonato', label: 'Campeonato' },
  { id: 'ferrari', label: 'Pilotos' },
  { id: 'wec', label: 'WEC' },
  { id: 'blog', label: 'Blog' },
  { id: 'agenda', label: 'Agenda' },
]

// Destino de um atalho. scroll-mt: para abaixo da faixa presa no topo, sem ela cobrir o título.
function Block({ id, className = '', children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <div id={id} className={`scroll-mt-20 ${className}`}>
      {children}
    </div>
  )
}

// A home é estática, mas se refaz a cada hora para a "próxima corrida" virar na hora certa.
export const revalidate = 3600

// async: a home também busca os posts mais recentes no banco. Continua sendo uma
// página estática; o hook de src/collections/Posts.ts a refaz quando um post é publicado.
export default async function Home() {
  const slides = getSlides()
  // As três buscas saem juntas (Promise.all), não uma depois da outra.
  const [recentPosts, f1, wec] = await Promise.all([getRecentPosts(3), getHomeF1(), getHomeWec()])

  return (
    <main className="bg-b1">
      <Header />
      <section className="container m-auto my-12 grid items-center gap-8 px-4 py-6 max-md:my-4 max-md:py-4 lg:grid-cols-2 lg:gap-12">
        <div className="text-balance">
          <span className="fade-in stagger-1 flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
            <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
            Passione senza fine
          </span>
          <h1 className="fade-in stagger-2 mt-2 mb-4 font-display text-8xl font-bold text-c1 max-md:text-5xl">
            A paixão nos move.
          </h1>
          <p className="fade-in stagger-3 font-sans text-sm text-c5">
            O corno do ADM 2 ainda está desenvolvendo esse site. Aguardem novidades.
          </p>
          {/* O convite do grupo fica em Minha conta: só entra quem tem conta no site. */}
          <div className="fade-in stagger-4 mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <GroupLink />
            <Link href="/comunidade" className="font-sans text-sm text-c1 underline transition-colors hover:text-P4">
              Ver as regras
            </Link>
          </div>
          <p className="fade-in stagger-4 mt-3 font-sans text-xs text-c5">Só para quem tem conta no site. É grátis.</p>
        </div>
        <ImageCarousel slides={slides} className="fade-in stagger-4 lg:justify-self-end" />
      </section>
      <SectionNav items={SECTIONS} variant="page" label="Nesta página" />
      {/* Próxima corrida da Ferrari, na F1 ou no WEC (a que vier primeiro). */}
      <Block id="corrida">
        <NextRaceCard className="fade-in stagger-5" />
      </Block>
      {/* Logado: o card do seu piloto. Visitante: o convite para criar conta.
          A página continua estática para todos; quem decide é o navegador. */}
      <Block id="piloto">
        <MyDriverCard />
      </Block>
      <Block id="torcida" className="container m-auto px-4">
        <TopDrivers />
        <TopTeams />
      </Block>
      {/* Os 100 primeiros torcedores: quantos números restam e quem escolheu aparecer. */}
      <PrimaOraSection />
      <Block id="bolao">
        <PoolCard />
      </Block>
      <Block id="quiz">
        <RaceQuiz />
      </Block>
      {/* Um resumo de cada seção do site, com link para a página completa. */}
      <Block id="resultado">
        <LastRace data={f1} />
      </Block>
      <Block id="campeonato">
        <SeasonSnapshot data={f1} />
      </Block>
      <Block id="ferrari">
        <OurDrivers data={f1} />
      </Block>
      <Block id="wec">
        <WecBlock data={wec} />
      </Block>
      <Block id="blog">
        <PostsSection
          eyebrow="Direto do box"
          title="Últimos do blog"
          posts={recentPosts}
          className="fade-in stagger-6 container m-auto mb-16 px-4"
        />
      </Block>
      <Block id="agenda">
        <UpcomingRaces f1={f1} wec={wec} />
      </Block>
      <Footer className="fade-in stagger-7" />
    </main>
  )
}
