import ScrollToHash from '@/components/ScrollToHash'
import Share from '@/components/Share'
import { shareButton } from '@/components/share-button'
import { siteUrl } from '@/lib/newsletter/token'
import { pickToken, pickVersion } from '@/lib/pool/share'

// Aparece para quem já palpitou. O link é secreto: só existe para o dono do palpite, e abre para quem ele mandar.
export default function SharePick({ doc, race }: { doc: { id: number; updatedAt: string }; race: string }) {
  const path = `/palpite/${pickToken(doc.id)}`
  const version = `?v=${pickVersion(doc.updatedAt)}`
  return (
    <section id="compartilhar" aria-labelledby="titulo-compartilhar" className="mt-4 scroll-mt-6 border-t border-b4 pt-6">
      <ScrollToHash id="compartilhar" />
      <h3 id="titulo-compartilhar" className="font-display text-2xl font-semibold text-c1">
        Desafie a sua torcida
      </h3>
      <p className="mt-1 mb-4 font-sans text-sm text-c5">Mande o seu palpite com o seu capacete. Quem abrir o link vê o que você escolheu, mesmo antes do prazo.</p>
      <Share title={`Meu palpite para o ${race} está feito. E você: entende mais que a estratégia da Ferrari?`} url={`${siteUrl()}${path}${version}`} label="Compartilhar o palpite">
        <a href={`${path}/imagem${version}`} download="meu-palpite.png" className={shareButton}>
          Baixar imagem
        </a>
      </Share>
    </section>
  )
}
