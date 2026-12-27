import PartnerCard from '@/components/PartnerCard'
import SectionHeading from '@/components/SectionHeading'
import type { Partner } from '@/lib/x-partners'

// Perfis parceiros de todos os pilotos que a pessoa acompanha, para quem está logado. Fica dentro do cartão
// "Seu piloto" (MyDriverCard), que já busca os dados da pessoa. Sem perfil para ela, a seção não existe.
export default function PartnersSection({ partners }: { partners: Partner[] }) {
  if (partners.length === 0) return null
  return (
    <section id="parceiros" aria-labelledby="parceiros-titulo" className="fade-in container m-auto mb-16 scroll-mt-20 px-4">
      <SectionHeading id="parceiros-titulo" eyebrow="Perfis parceiros no X" title="Para seguir com os seus pilotos" />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {partners.map((p) => (
          <li key={p.handle}>
            <PartnerCard partner={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}
