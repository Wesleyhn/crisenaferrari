import PartnerCard from '@/components/PartnerCard'
import SectionHeading from '@/components/SectionHeading'
import type { Partner } from '@/lib/x-partners'

// Perfis parceiros na home, para quem está logado. Fica dentro do cartão "Seu piloto" (MyDriverCard),
// que já busca os dados da pessoa. Sem perfil para ela, a seção não existe.
export default function PartnersSection({ partners, mainAbout }: { partners: Partner[]; mainAbout: string[] }) {
  if (partners.length === 0) return null
  // "torce" só quando o perfil é do piloto principal ou da equipe dele.
  const { about } = partners[0]
  const title = `Para quem ${mainAbout.includes(about) ? 'torce por' : 'acompanha'} ${about}`
  return (
    <section id="parceiros" aria-labelledby="parceiros-titulo" className="fade-in container m-auto mb-16 scroll-mt-20 px-4">
      <SectionHeading id="parceiros-titulo" eyebrow="Perfis parceiros no X" title={title} />
      <ul className="grid gap-3 md:grid-cols-3">
        {partners.map((p) => (
          <li key={p.handle}>
            <PartnerCard partner={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}
