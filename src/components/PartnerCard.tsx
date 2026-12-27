import { teamColor } from '@/lib/f1/format'
import { xUrl } from '@/lib/x-handle'
import type { Partner } from '@/lib/x-partners'

// Perfil parceiro em uma linha, com a borda na cor da equipe (como em "Também acompanha", na home).
// Só link: embutir os posts deixaria a página pesada e o X rastrearia o visitante.
export default function PartnerCard({ partner, showNote = false }: { partner: Partner; showNote?: boolean }) {
  return (
    <a
      href={xUrl(partner.handle)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-full items-center gap-3 rounded-xl border border-b4 bg-b2 px-4 py-3 font-sans text-xs text-c5 transition-colors hover:border-c5"
      style={{ borderLeftColor: teamColor(partner.color), borderLeftWidth: 4 }}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-c1 [word-break:break-word]">{partner.name}</span>
        <span className="block [word-break:break-word]">
          {partner.about} · @{partner.handle}
        </span>
        {showNote && partner.note && <span className="mt-1 block">{partner.note}</span>}
      </span>
      <span className="text-sm text-c1" aria-hidden="true">
        ↗
      </span>
      <span className="sr-only"> (abre o X em outra aba)</span>
    </a>
  )
}
