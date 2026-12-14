'use client'

import { useActionState } from 'react'
import { deleteAccount, updateProfile, type ProfileState } from './actions'

type DriverOption = { id: number; label: string }

const inputClass =
  'h-12 w-full rounded-xl border border-b4 bg-b2 px-4 text-c1 focus:border-c5 focus:outline-none'

// useActionState: liga o formulário à Server Action e guarda a resposta (ok/erro)
// para mostrar na tela, sem precisar de useState + fetch à mão.
export function ProfileForm({
  displayName,
  favoriteDriver,
  newsletter,
  drivers,
}: {
  displayName: string
  favoriteDriver: number | null
  newsletter: boolean
  drivers: DriverOption[]
}) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {})

  return (
    <form action={action} className="flex flex-col gap-5 font-sans">
      <div className="flex flex-col gap-2">
        <label htmlFor="displayName" className="text-sm text-c5">
          Nome de exibição <span className="text-xs">(aparece para os outros torcedores)</span>
        </label>
        <input
          id="displayName"
          name="displayName"
          defaultValue={displayName}
          required
          minLength={2}
          maxLength={30}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="favoriteDriver" className="text-sm text-c5">
          Piloto favorito
        </label>
        <select id="favoriteDriver" name="favoriteDriver" defaultValue={favoriteDriver ?? ''} className={inputClass}>
          <option value="">Nenhum (sofro com todos)</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-b4 bg-b2 p-4 text-sm text-c5">
        <input type="checkbox" name="newsletter" defaultChecked={newsletter} className="mt-0.5 size-4 accent-P4" />
        <span>
          <strong className="text-c1">Receber os posts novos por e-mail.</strong> Só quando sair texto novo no blog, sem
          propaganda. Dá para sair a qualquer momento, aqui ou pelo link no próprio e-mail.
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl bg-P4 font-medium text-c1 transition-opacity disabled:opacity-40"
      >
        {pending ? 'Salvando…' : 'Salvar perfil'}
      </button>

      <p aria-live="polite" className="min-h-5 text-sm">
        {state.ok && !pending && <span className="text-P6">Perfil salvo.</span>}
        {state.error && <span className="text-P4">{state.error}</span>}
      </p>
    </form>
  )
}

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<ProfileState, FormData>(deleteAccount, {})

  return (
    <form action={action} className="flex flex-col gap-3 font-sans">
      <label htmlFor="confirm" className="text-sm text-c5">
        Digite <strong className="text-c1">APAGAR</strong> para confirmar. Isso apaga seu perfil e seu login, e não
        dá para desfazer.
      </label>
      <input id="confirm" name="confirm" autoComplete="off" className={inputClass} />
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl border border-P4 font-medium text-P4 transition-colors hover:bg-P4 hover:text-c1 disabled:opacity-40"
      >
        {pending ? 'Apagando…' : 'Apagar minha conta'}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-P4">
          {state.error}
        </p>
      )}
    </form>
  )
}
