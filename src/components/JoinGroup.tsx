'use client'

// Só esta parte da página /comunidade precisa rodar no navegador (o checkbox tem estado).
// O resto da página continua sendo Server Component e chega pronto em HTML.

import { useState } from 'react'

const WHATSAPP_URL = 'https://chat.whatsapp.com/JF7Le0SvI3JBr0jhqOwIGj'

export default function JoinGroup({ className = '' }: { className?: string }) {
  const [accepted, setAccepted] = useState(false)

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <label className="flex cursor-pointer items-center gap-3 font-sans text-sm text-c1">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          className="size-5 shrink-0 cursor-pointer accent-P1"
        />
        Li e concordo com as regras do grupo
      </label>

      {accepted ? (
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl bg-P1 px-6 py-4 text-center font-display text-2xl font-semibold text-c1 transition-colors hover:bg-P2"
        >
          Entrar no grupo do WhatsApp
        </a>
      ) : (
        <button
          type="button"
          disabled
          className="cursor-not-allowed rounded-xl bg-b3 px-6 py-4 font-display text-2xl font-semibold text-c5"
        >
          Entrar no grupo do WhatsApp
        </button>
      )}
    </div>
  )
}
