'use client'

import { startTransition, useActionState } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import type { CollectionItem } from '@/lib/collection-db'
import { MAX_DRIVERS, MAX_OTHER_DRIVERS } from '@/lib/fan-limits'
import { NICKNAME_MAX, NICKNAME_MIN } from '@/lib/nickname'
import { deleteAccount, updateProfile, type ProfileState } from './actions'

type DriverOption = { id: number; label: string }
type CarOption = { number: string; label: string }
type AvatarOption = { value: string; label: string }

export type ProfileValues = {
  nickname: string
  displayName: string
  favoriteDriver: number | null
  otherDrivers: number[]
  wecCar: string | null
  avatar: string
  fanSince: number | null
  newsletter: boolean
  newsletterTopic: string
}

const inputClass =
  'h-12 w-full rounded-xl border border-b4 bg-b2 px-4 text-c1 focus:border-c5 focus:outline-none'
const legendClass = 'mb-2 text-sm text-c5'
// Cartões de escolha (avatar, carro, assunto): o rádio fica escondido e o cartão mostra a escolha.
const chipClass =
  'flex cursor-pointer items-center justify-center rounded-xl border border-b4 bg-b2 text-sm text-c5 transition-colors hover:border-c5 has-[:checked]:border-P4 has-[:checked]:text-c1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-c1'

// useActionState: liga o formulário à Server Action e guarda a resposta (ok/erro)
// para mostrar na tela, sem precisar de useState + fetch à mão.
export function ProfileForm({
  values,
  drivers,
  cars,
  avatars,
  collection,
}: {
  values: ProfileValues
  drivers: DriverOption[]
  cars: CarOption[]
  avatars: AvatarOption[]
  collection: CollectionItem[]
}) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {})
  const year = new Date().getFullYear()

  return (
    // onSubmit em vez de action={...}: o React limpa o formulário depois de uma action,
    // e quem escolhesse um nickname já usado perderia o resto do que preencheu.
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
      className="flex flex-col gap-6 font-sans"
    >
      <fieldset>
        <legend className={legendClass}>Avatar</legend>
        <div className="grid grid-cols-4 gap-2">
          {avatars.map((a) => (
            <label key={a.value} className={`${chipClass} flex-col gap-1 p-2 ${a.value === 'oro' ? 'col-span-4' : ''}`} title={a.label}>
              <input type="radio" name="avatar" value={a.value} defaultChecked={values.avatar === a.value} className="sr-only" />
              <HelmetAvatar avatar={a.value} className="size-12" />
              <span className="text-[11px] leading-tight">{a.value === 'oro' ? `${a.label} · só Prima Ora` : a.label}</span>
            </label>
          ))}
        </div>

        {collection.length > 0 && (
          <div id="colecao" className="mt-5 scroll-mt-24">
            <p className="mb-2 text-sm text-c5">
              Edições especiais <span className="text-xs">(ganhou, é sua para sempre)</span>
            </p>
            <div className="flex flex-col gap-2">
              {collection.map((c) => {
                const owned = c.status === 'won'
                return (
                  <label key={c.value} className={`${chipClass} justify-start! gap-3 p-3 ${owned ? '' : 'cursor-not-allowed! hover:border-b4!'}`}>
                    <input type="radio" name="avatar" value={c.value} defaultChecked={owned && values.avatar === c.value} disabled={!owned} className="sr-only" />
                    <HelmetAvatar avatar={c.value} className={`size-14 shrink-0 ${owned ? '' : c.status === 'waiting' ? 'opacity-70' : 'opacity-50 grayscale'}`} />
                    <span>
                      <span className="block font-medium text-c1">{c.label}</span>
                      <span className="block text-xs">{c.note}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        )}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="nickname" className="text-sm text-c5">
          Nickname <span className="text-xs">(aparece para os outros)</span>
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-4 flex items-center text-c5" aria-hidden="true">
            @
          </span>
          <input
            id="nickname"
            name="nickname"
            defaultValue={values.nickname}
            required
            minLength={NICKNAME_MIN}
            maxLength={NICKNAME_MAX}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="ze_da_curva"
            aria-describedby="nickname-ajuda"
            className={`${inputClass} scroll-mt-24 pl-9 lowercase`}
          />
        </div>
        <p id="nickname-ajuda" className="text-xs text-c5">
          Só seu: ninguém mais pode usar o mesmo. É o seu nome no bolão e no link do seu perfil. Letras sem acento,
          números, hífen e _.
        </p>
      </div>

      <div className="grid grid-cols-[1fr_10.5rem] gap-3 max-sm:grid-cols-1">
        <div className="flex flex-col gap-2">
          <label htmlFor="displayName" className="text-sm text-c5">
            Nome e sobrenome <span className="text-xs">(só você vê)</span>
          </label>
          <input
            id="displayName"
            name="displayName"
            defaultValue={values.displayName}
            required
            minLength={2}
            maxLength={60}
            autoComplete="name"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="fanSince" className="text-sm text-c5">
            Acompanha a F1 desde
          </label>
          <input
            id="fanSince"
            name="fanSince"
            type="number"
            inputMode="numeric"
            min={1950}
            max={year}
            placeholder="Ex.: 2004"
            defaultValue={values.fanSince ?? ''}
            className={inputClass}
          />
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className={legendClass}>Pilotos que você acompanha (até {MAX_DRIVERS})</legend>
        <label htmlFor="favoriteDriver" className="text-xs text-c5">
          Principal <span>(aparece em destaque na home)</span>
        </label>
        <select id="favoriteDriver" name="favoriteDriver" defaultValue={values.favoriteDriver ?? ''} className={inputClass}>
          <option value="">Nenhum (sofro com todos)</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
        {Array.from({ length: MAX_OTHER_DRIVERS }, (_, i) => (
          <select
            key={i}
            name="otherDrivers"
            aria-label={`Outro piloto ${i + 1} (opcional)`}
            defaultValue={values.otherDrivers[i] ?? ''}
            className={`${inputClass} mt-1`}
          >
            <option value="">{i === 0 ? '+ Outro piloto (opcional)' : '+ Mais um (opcional)'}</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        ))}
      </fieldset>

      <fieldset>
        <legend className={legendClass}>Seu carro no WEC</legend>
        <div className="grid grid-cols-4 gap-2">
          {[{ number: '', label: 'Nenhum' }, ...cars].map((car) => (
            <label key={car.number || 'none'} className={`${chipClass} h-14 flex-col`}>
              <input type="radio" name="wecCar" value={car.number} defaultChecked={(values.wecCar ?? '') === car.number} className="sr-only" />
              {car.number ? <span className="font-mono text-lg text-c1">#{car.number}</span> : <span>Nenhum</span>}
              {car.number && <span className="text-[11px] leading-tight">{car.label}</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3 rounded-xl border border-b4 bg-b2 p-4 text-sm text-c5">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="newsletter" defaultChecked={values.newsletter} className="mt-0.5 size-4 accent-P4" />
          <span>
            <strong className="text-c1">Receber os posts novos por e-mail.</strong> Só quando sair texto novo no blog,
            sem propaganda. Dá para sair a qualquer momento, aqui ou pelo link no próprio e-mail.
          </span>
        </label>
        <div className="flex flex-wrap gap-2 pl-7" role="radiogroup" aria-label="Assuntos da newsletter">
          {[
            { value: 'all', label: 'F1 e WEC' },
            { value: 'f1', label: 'Só F1' },
            { value: 'wec', label: 'Só WEC' },
          ].map((t) => (
            <label key={t.value} className={`${chipClass} h-9 px-4`}>
              <input type="radio" name="newsletterTopic" value={t.value} defaultChecked={values.newsletterTopic === t.value} className="sr-only" />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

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
