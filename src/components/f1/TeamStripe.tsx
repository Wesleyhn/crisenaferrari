import { teamColor } from '@/lib/f1/format'

// Faixinha vertical na cor da equipe, como nas transmissões de TV.
export default function TeamStripe({ color, className = 'h-5' }: { color?: string | null; className?: string }) {
  return (
    <span
      className={`inline-block w-1 shrink-0 rounded-full ${className}`}
      style={{ backgroundColor: teamColor(color) }}
      aria-hidden="true"
    />
  )
}
