'use client'

// Só esta parte precisa rodar no navegador (o checkbox tem estado). O endereço do grupo chega
// por prop, do servidor, e só para quem está logado: nunca escreva o link aqui, porque este
// arquivo vai para o navegador de todo mundo e o repositório é público.

import { useState } from 'react'

export default function JoinGroup({ url }: { url: string }) {
  const [accepted, setAccepted] = useState(false)
  const buttonClass = 'flex h-12 items-center justify-center rounded-xl px-5 text-center font-medium transition-colors'

  return (
    <div className="flex flex-col gap-4">
      <label className="flex cursor-pointer items-center gap-3 text-c1">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          className="size-5 shrink-0 cursor-pointer accent-P1"
        />
        Li e concordo com as regras do grupo
      </label>

      {accepted ? (
        <a href={url} target="_blank" rel="noreferrer" className={`${buttonClass} bg-P4 text-c1 hover:bg-P2`}>
          Entrar no grupo do WhatsApp
        </a>
      ) : (
        <button type="button" disabled className={`${buttonClass} cursor-not-allowed bg-b3 text-c5`}>
          Entrar no grupo do WhatsApp
        </button>
      )}
    </div>
  )
}
