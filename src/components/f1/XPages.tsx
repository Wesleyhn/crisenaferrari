import PartnerCard from '@/components/PartnerCard'
import type { Partner } from '@/lib/x-partners'

// Perfis parceiros na página do piloto: os dele e os da equipe (cadastrados no painel, em Pilotos e Equipes).
export default function XPages({ partners, driverName }: { partners: Partner[]; driverName: string }) {
  if (partners.length === 0) return null
  return (
    <section aria-labelledby="no-x" className="fade-in stagger-5 mt-12">
      <h2 id="no-x" className="mb-4 font-display text-3xl font-semibold text-c1">
        Para acompanhar no X
      </h2>
      <ul className="grid gap-3 md:grid-cols-3">
        {partners.map((p) => (
          <li key={p.handle}>
            <PartnerCard partner={p} showNote />
          </li>
        ))}
      </ul>
      <p className="mt-3 font-sans text-xs text-c5">
        Perfis parceiros, de fãs e de notícias. Não têm vínculo com {driverName} nem com a equipe.
      </p>
    </section>
  )
}
