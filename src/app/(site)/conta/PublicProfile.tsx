'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { setPublicProfile, type ProfileState } from './actions'

// Precisa de nickname (é o endereço). active = o torcedor ligou o perfil público.
export default function PublicProfile({ nickname, active }: { nickname: string | null; active: boolean }) {
  const path = active && nickname ? `/torcedor/${nickname}` : null
  const [state, action, pending] = useActionState<ProfileState, FormData>(setPublicProfile, {})
  const [message, setMessage] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`)
      setMessage('Link copiado.')
    } catch {
      setMessage('Não deu para copiar. Abra o perfil e copie o endereço.')
    }
  }

  // No celular abre a janela de compartilhar do aparelho (WhatsApp, Instagram...).
  // Navegador sem isso: copia o link.
  const share = async () => {
    if (!navigator.share) return copy()
    try {
      await navigator.share({ title: 'Meu perfil no Crise na Ferrari', url: `${window.location.origin}${path}` })
    } catch {
      // A pessoa fechou a janela sem compartilhar: não é erro.
    }
  }

  return (
    <div className="flex flex-col gap-4 font-sans text-sm text-c5">
      {path ? (
        <>
          <p>
            Seu perfil está <strong className="text-c1">público</strong>: qualquer pessoa com o link pode ver.
          </p>
          <Link href={path} prefetch={false} className="rounded-xl border border-b4 bg-b2 px-4 py-3 font-mono break-all text-c1 transition-colors hover:border-c5">
            {path}
          </Link>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={share} className="h-12 rounded-xl bg-P4 font-medium text-c1">
              Compartilhar
            </button>
            <button type="button" onClick={copy} className="h-12 rounded-xl border border-b4 text-c1 transition-colors hover:border-c5">
              Copiar link
            </button>
          </div>
          <p className="text-xs">Se você trocar o nickname, o link muda e o antigo para de funcionar.</p>
        </>
      ) : (
        <p>
          Ganhe um link para mandar no grupo, com seu nickname, avatar, desde quando acompanha a F1, seus pilotos, seu carro
          no WEC e sua posição no bolão. Seu nome e seu e-mail nunca aparecem. Dá para desativar quando quiser.
        </p>
      )}

      {!nickname && (
        <p className="text-c1">
          Primeiro,{' '}
          <a href="#nickname" className="underline">
            escolha o seu nickname
          </a>{' '}
          e salve o perfil.
        </p>
      )}

      <form action={action} hidden={!nickname}>
        <input type="hidden" name="public" value={path ? '0' : '1'} />
        <button
          type="submit"
          disabled={pending}
          className={
            path
              ? 'text-c5 underline transition-colors hover:text-c1 disabled:opacity-40'
              : 'h-12 w-full rounded-xl bg-P4 px-8 font-medium text-c1 transition-opacity disabled:opacity-40 lg:w-auto'
          }
        >
          {pending ? 'Salvando…' : path ? 'Desativar perfil público' : 'Ativar perfil público'}
        </button>
      </form>

      <p aria-live="polite" className="empty:hidden">
        {state.error ? <span className="text-P4">{state.error}</span> : path && message}
      </p>
    </div>
  )
}
