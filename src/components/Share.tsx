'use client'

import { useState } from 'react'
import { shareButton } from './share-button'

type Props = { title: string; url: string; label?: string; className?: string; children?: React.ReactNode }

// WhatsApp e X são links comuns: funcionam até sem JavaScript, e nenhum código deles roda no site.
// children: um botão a mais, no fim da fila (o bolão usa para baixar a imagem).
export default function Share({ title, url, label = 'Compartilhar o post', className = '', children }: Props) {
  const [message, setMessage] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copiado')
    } catch {
      setMessage('Não deu para copiar. Tente pelo WhatsApp ou pelo X.')
    }
  }

  return (
    <div role="group" aria-label={label} className={`flex flex-wrap items-center gap-2 ${className}`}>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`} target="_blank" rel="noopener noreferrer" className={shareButton}>
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.200 8.200 0 0 1-4.200-1.150l-.3-.18-3 .78.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.140c-.25-.12-1.460-.72-1.690-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.97-.14.16-.29.18-.53.06a6.700 6.700 0 0 1-3.360-2.930c-.25-.44.25-.4.72-1.350.08-.16.04-.3-.02-.43l-.75-1.800c-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3c-.22.25-.86.84-.86 2.050s.88 2.380 1 2.540c.12.16 1.730 2.640 4.190 3.700 1.560.67 2.170.73 2.950.61.47-.07 1.460-.6 1.660-1.170.2-.58.2-1.070.14-1.170-.06-.1-.22-.16-.47-.28Z" />
        </svg>
        WhatsApp
      </a>
      <a
        href={`https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={shareButton}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
          <path d="M17.800 3h3.100l-6.800 7.700L22 21h-6.200l-4.900-6.300L5.400 21H2.300l7.200-8.200L2 3h6.400l4.400 5.800L17.800 3Zm-1.100 16.200h1.700L7.400 4.700H5.600l11.100 14.500Z" />
        </svg>
        <span className="sr-only">Compartilhar no </span>X
      </a>
      <button type="button" onClick={copy} className={shareButton}>
        Copiar link
      </button>
      {children}
      <span role="status" className="font-sans text-sm text-c5">
        {message}
      </span>
    </div>
  )
}
