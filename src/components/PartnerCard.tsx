import { xUrl } from '@/lib/x-handle'
import type { Partner } from '@/lib/x-partners'

// Cartão de um perfil parceiro. Só link: embutir os posts deixaria a página pesada e o X rastrearia o visitante.
export default function PartnerCard({ partner }: { partner: Partner }) {
  return (
    <a
      href={xUrl(partner.handle)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-full flex-col rounded-xl border border-b4 bg-b2 p-5 font-sans text-sm text-c5 transition-colors hover:border-c5"
    >
      <span className="text-xs tracking-widest uppercase">{partner.about}</span>
      <span className="mt-1 flex items-start justify-between gap-3 text-base text-c1 [word-break:break-word]">
        {partner.name}
        <span aria-hidden="true">↗</span>
      </span>
      <span>@{partner.handle}</span>
      {partner.note && <span className="mt-2">{partner.note}</span>}
      <span className="sr-only"> (abre o X em outra aba)</span>
    </a>
  )
}
