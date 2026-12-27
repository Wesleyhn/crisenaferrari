'use client'

import { useState } from 'react'
import { AGENDAS, type AgendaKey } from '@/lib/agenda/options'

const buttonClass = 'flex h-12 items-center justify-center rounded-xl px-6 font-medium text-c1'

// "Leve para o seu calendário": a pessoa assina a agenda do site, e o celular dela se atualiza sozinho.
// base: endereço do site, vindo do servidor (ex.: https://crisenaferrari.com.br).
export default function AgendaSubscribe({ options, base }: { options: AgendaKey[]; base: string }) {
  const [key, setKey] = useState<AgendaKey>(options[0])
  const [copied, setCopied] = useState<'ok' | 'error' | null>(null)
  const url = `${base}/agenda/${key}.ics`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied('ok')
    } catch {
      setCopied('error') // sem permissão: o endereço está na tela para copiar à mão
    }
  }

  return (
    <section aria-labelledby="agenda" id="assinar" className="mt-12 scroll-mt-24 rounded-2xl border border-b4 bg-b2 p-6 font-sans max-md:p-4">
      <h2 id="agenda" className="font-display text-3xl font-semibold text-c1">
        Leve para o seu calendário
      </h2>
      <p className="mt-1 text-sm text-c5">
        As corridas aparecem no calendário do seu celular, no seu fuso. Se um horário mudar, ele se atualiza sozinho. Grátis e sem conta.
      </p>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm text-c5">O que você quer acompanhar?</legend>
        <div className="grid gap-2 md:grid-cols-3">
          {options.map((option) => (
            <label
              key={option}
              className="flex cursor-pointer flex-col justify-center rounded-xl border border-b4 px-4 py-3 text-sm transition-colors hover:border-c5 has-[:checked]:border-P4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-c1"
            >
              <input
                type="radio"
                name="agenda"
                value={option}
                checked={option === key}
                onChange={() => {
                  setKey(option)
                  setCopied(null)
                }}
                className="sr-only"
              />
              <span className="text-c1">{AGENDAS[option].label}</span>
              <span className="text-xs text-c5">{AGENDAS[option].detail}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-3 font-medium text-c1">iPhone, iPad e Mac</h3>
          {/* webcal:// é o mesmo endereço, mas abre direto o aplicativo Calendário */}
          <a href={url.replace(/^https?:/, 'webcal:')} className={`${buttonClass} bg-P4`}>
            Assinar no Calendário
          </a>
          <p className="mt-2 text-xs text-c5">Toque e confirme em &quot;Assinar&quot;.</p>
        </div>

        <div>
          <h3 className="mb-3 font-medium text-c1">Android e Google Agenda</h3>
          <button type="button" onClick={copy} className={`${buttonClass} w-full cursor-pointer border border-b4 transition-colors hover:border-c5`}>
            Copiar endereço
          </button>
          <p aria-live="polite" className="mt-2 text-xs text-c5">
            {copied === 'ok' ? 'Endereço copiado.' : copied === 'error' ? 'Não deu para copiar. Selecione o endereço abaixo.' : 'O Google só aceita assinar pelo computador, uma vez:'}
          </p>
          <ol className="mt-2 list-decimal pl-5 text-sm text-c5">
            <li>
              No computador, abra o{' '}
              <a href="https://calendar.google.com/calendar/r/settings/addbyurl" target="_blank" rel="noopener noreferrer" className="text-c1 underline">
                Google Agenda em &quot;Do URL&quot;
              </a>
              .
            </li>
            <li>
              Cole este endereço: <span className="text-c1 select-all [word-break:break-all]">{url}</span>
            </li>
            <li>Clique em &quot;Adicionar agenda&quot;. Ela aparece também no celular.</li>
          </ol>
        </div>
      </div>
    </section>
  )
}
