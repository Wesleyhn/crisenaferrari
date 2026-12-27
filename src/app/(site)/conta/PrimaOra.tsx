'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import { setFounderPublic, type ProfileState } from './actions'

// Só para quem tem o número: mostra o selo e liga ou desliga a presença na seção Prima Ora da home.
export default function PrimaOra({ number, nickname, listed }: { number: number; nickname: string | null; listed: boolean }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(setFounderPublic, {})
  return (
    <div className="flex flex-col gap-4 font-sans text-sm text-c5">
      <p>
        <PrimaOraBadge number={number} />
      </p>
      <p>
        Você está entre os 100 primeiros torcedores do site. O selo aparece ao lado do seu nickname, e o capacete Oro já
        está liberado no seu perfil.
      </p>
      {nickname ? (
        <form action={action}>
          <input type="hidden" name="public" value={listed ? '0' : '1'} />
          {listed && (
            <p className="mb-3">
              Você <strong className="text-c1">aparece</strong> na seção{' '}
              <Link href="/#prima-ora" prefetch={false} className="text-c1 underline">
                Prima Ora
              </Link>{' '}
              da página inicial.
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className={
              listed
                ? 'text-c5 underline transition-colors hover:text-c1 disabled:opacity-40'
                : 'h-12 w-full rounded-xl bg-P4 font-medium text-c1 transition-opacity disabled:opacity-40'
            }
          >
            {pending ? 'Salvando…' : listed ? 'Deixar de aparecer' : 'Quero aparecer na página inicial'}
          </button>
          {!listed && <p className="mt-2 text-xs">Aparecem só o seu nickname, o capacete e o número. Dá para sair quando quiser, e a mudança leva até 1 minuto.</p>}
        </form>
      ) : (
        <p className="text-c1">
          Para aparecer na página inicial,{' '}
          <a href="#nickname" className="underline">
            escolha o seu nickname
          </a>{' '}
          e salve o perfil.
        </p>
      )}
      <p aria-live="polite" className="text-P4 empty:hidden">
        {state.error}
      </p>
    </div>
  )
}
