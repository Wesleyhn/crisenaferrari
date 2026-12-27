'use client'

import Link from 'next/link'
import { startTransition, useActionState, useEffect, useState } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import PartnerCard from '@/components/PartnerCard'
import { AVATARS, DEFAULT_AVATAR, DRIVER_AVATAR, isAvatarKey } from '@/lib/avatars'
import type { CollectionItem } from '@/lib/collection-db'
import { teamLocked, type DriverLock } from '@/lib/driver-lock'
import { MAX_DRIVERS, MAX_OTHER_DRIVERS } from '@/lib/fan-limits'
import { NICKNAME_MAX, NICKNAME_MIN } from '@/lib/nickname'
import { partnersFor, type DriverPages } from '@/lib/x-partners'
import { deleteAccount, updateProfile, type ProfileState } from './actions'
import Card from './Card'

type DriverOption = DriverPages & { id: number; label: string; helmet: string | null } // helmet null = fora do grid
type TeamOption = Exclude<DriverPages['team'], number | null | undefined> & { id: number }
type Lock = { status: DriverLock; season: number; until: string | null; started: boolean }
type CarOption = { number: string; label: string }
type AvatarOption = { value: string; label: string }

export type ProfileValues = {
  nickname: string
  displayName: string
  favoriteDriver: number | null
  favoriteTeam: number | null // null = a equipe do piloto principal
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

function lockNote(lock: Lock, offGrid: boolean) {
  if (offGrid) return 'Este piloto não está no grid: escolha outro sem gastar a sua troca.'
  if (lock.status === 'used') return `Você já usou a troca de ${lock.season}. O próximo ano começa com a escolha liberada.`
  if (lock.status === 'last') return `Você ainda pode trocar uma vez em ${lock.season}. O capacete vai junto com o piloto.`
  if (lock.started) return `Vale pela temporada: depois de escolher, dá para trocar uma vez só em ${lock.season}.`
  if (lock.until) return `Troque à vontade até ${lock.until}. Depois disso, só uma troca até o fim de ${lock.season}.`
  return 'Você ganha o capacete dele. Se trocar de piloto, o capacete troca junto.'
}

function teamNote(lock: Lock, locked: boolean) {
  const base = 'É a sua torcida no duelo do bolão.'
  if (locked) return `${base} Vale até o fim de ${lock.season}; o próximo ano começa com a escolha liberada.`
  if (lock.started) return `${base} Se escolher uma, ela vale até o fim de ${lock.season}, sem troca.`
  if (lock.until) return `${base} Troque à vontade até ${lock.until}. Depois disso, vale até o fim de ${lock.season}.`
  return base
}

// useActionState: liga o formulário à Server Action e guarda a resposta (ok/erro)
// para mostrar na tela, sem precisar de useState + fetch à mão.
export function ProfileForm({
  values,
  drivers,
  teams,
  cars,
  avatars,
  collection,
  lock,
}: {
  values: ProfileValues
  drivers: DriverOption[]
  teams: TeamOption[]
  cars: CarOption[]
  avatars: AvatarOption[]
  collection: CollectionItem[]
  lock: Lock
}) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {})
  const year = new Date().getFullYear()
  const [main, setMain] = useState(String(values.favoriteDriver ?? ''))
  const locked = lock.status === 'used'
  const mainDriver = drivers.find((d) => String(d.id) === main)
  const [team, setTeam] = useState(String(values.favoriteTeam ?? ''))
  const teamFixed = teamLocked({ started: lock.started, hasTeam: values.favoriteTeam !== null })
  const ownTeam = teams.find((t) => String(t.id) === team)
  const driverTeam = mainDriver?.team && typeof mainDriver.team === 'object' ? mainDriver.team.name : null
  // Perfis parceiros dos pilotos e da equipe escolhidos: a lista muda na hora, antes de salvar.
  const [others, setOthers] = useState(values.otherDrivers.map(String))
  const partners = partnersFor([
    ...(mainDriver ? [mainDriver] : []),
    ...(ownTeam ? [{ lastName: ownTeam.name, team: ownTeam }] : []),
    ...others.flatMap((id) => drivers.find((d) => String(d.id) === id) ?? []),
  ])
  // A pergunta só vale para o piloto que está no campo agora.
  const confirm = state.confirm && state.confirm.id === Number(main || 0) && !pending ? state.confirm : null

  // A prévia grande acompanha a escolha na hora, antes de salvar.
  const [avatar, setAvatar] = useState(values.avatar)
  const preview = avatar === DRIVER_AVATAR ? (mainDriver?.helmet ?? DEFAULT_AVATAR) : avatar
  // Mexeu em algo e ainda não salvou. Depois de salvar, volta a falso no envio.
  const [dirty, setDirty] = useState(false)

  // Chegou a resposta de "salvo": os campos voltam a mostrar o que ficou gravado (o servidor arruma o nickname
  // e tira piloto repetido). A `key` nova recria esses campos. Quem mexeu em algo durante o envio não perde nada.
  const [seen, setSeen] = useState(state)
  const [version, setVersion] = useState(0)
  const [justSaved, setJustSaved] = useState(false)
  if (state !== seen) {
    setSeen(state)
    setJustSaved(Boolean(state.ok))
    if (state.ok && !dirty) {
      setVersion(version + 1)
      setOthers(values.otherDrivers.map(String))
      setAvatar(values.avatar)
    }
  }
  // O aviso fica à vista por alguns segundos; depois a barra volta para o fim do formulário.
  useEffect(() => {
    if (!justSaved) return
    const timer = setTimeout(() => setJustSaved(false), 6000)
    return () => clearTimeout(timer)
  }, [justSaved, state])

  return (
    // onSubmit em vez de action={...}: o React limpa o formulário depois de uma action,
    // e quem escolhesse um nickname já usado perderia o resto do que preencheu.
    <form
      onChange={() => setDirty(true)}
      onSubmit={(e) => {
        e.preventDefault()
        // o botão clicado vai junto: é ele que leva a confirmação da troca
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter)
        setDirty(false)
        startTransition(() => action(data))
      }}
      // scroll-mb: quem navega com Tab não fica com o campo escondido atrás da barra de salvar
      className="flex flex-col gap-6 font-sans [&_:is(input,select,label)]:scroll-mb-32"
    >
      <Card id="pilotos" title="Pilotos e equipe" hint={`Até ${MAX_DRIVERS} pilotos e a equipe do coração.`}>
        <div className="flex flex-col gap-2">
          <label htmlFor="favoriteDriver" className="text-sm text-c5">
            Principal <span className="text-xs">(aparece em destaque na home)</span>
          </label>
          <select
            id="favoriteDriver"
            name="favoriteDriver"
            value={main}
            onChange={(e) => setMain(e.target.value)}
            disabled={locked}
            aria-describedby="piloto-ajuda"
            className={`${inputClass} disabled:opacity-60`}
          >
            <option value="">Nenhum (sofro com todos)</option>
            {/* só quem corre na temporada; quem já segue um piloto que saiu continua vendo o dele */}
            {drivers
              .filter((d) => d.helmet || d.id === values.favoriteDriver)
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
          </select>
          {/* campo desativado não vai no formulário: este manda o piloto atual */}
          {locked && <input type="hidden" name="favoriteDriver" value={main} />}
          <p id="piloto-ajuda" className="text-xs text-c5">
            {lockNote(lock, Boolean(values.favoriteDriver && !drivers.find((d) => d.id === values.favoriteDriver)?.helmet))}
          </p>
        </div>
        <fieldset
          key={version}
          className="mt-5"
          onChange={(e) => setOthers([...e.currentTarget.querySelectorAll('select')].map((s) => s.value))}
        >
          <legend className={legendClass}>
            Outros <span className="text-xs">(opcionais; troque quando quiser, não dão capacete)</span>
          </legend>
          <div className="grid gap-3 md:grid-cols-3">
            {Array.from({ length: MAX_OTHER_DRIVERS }, (_, i) => (
              <select
                key={i}
                name="otherDrivers"
                aria-label={`Outro piloto ${i + 1} (opcional)`}
                defaultValue={values.otherDrivers[i] ?? ''}
                className={inputClass}
              >
                <option value="">{i === 0 ? '+ Outro piloto' : '+ Mais um'}</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-col gap-2">
          <label htmlFor="favoriteTeam" className="text-sm text-c5">
            Equipe principal <span className="text-xs">(pode ser diferente da do seu piloto)</span>
          </label>
          <select
            id="favoriteTeam"
            name="favoriteTeam"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            disabled={teamFixed}
            aria-describedby="equipe-ajuda"
            className={`${inputClass} disabled:opacity-60`}
          >
            <option value="">A do meu piloto{driverTeam ? ` (${driverTeam})` : ''}</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          {teamFixed && <input type="hidden" name="favoriteTeam" value={team} />}
          <p id="equipe-ajuda" className="text-xs text-c5">
            {teamNote(lock, teamFixed)}
          </p>
        </div>
        {partners.length > 0 && (
          <div className="mt-6 border-t border-b4 pt-5" aria-live="polite">
            <p className={legendClass}>
              Perfis parceiros no X <span className="text-xs">(dos pilotos e da equipe que você escolheu)</span>
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {partners.map((p) => (
                <li key={p.handle}>
                  <PartnerCard partner={p} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <Card id="capacete" title="Capacete" hint="É a sua foto no bolão, nos comentários e no seu perfil.">
        <fieldset
          key={version}
          aria-labelledby="capacete-titulo"
          onChange={(e) => {
            const input = e.target as unknown as HTMLInputElement
            if (input.name === 'avatar') setAvatar(input.value)
          }}
          className="grid min-w-0 gap-6 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-8"
        >
          <div className="self-start max-lg:hidden lg:sticky lg:top-6" aria-hidden="true">
            <HelmetAvatar avatar={preview} className="size-44" />
            <p className="mt-3 text-center font-display text-xl font-bold text-c1">{isAvatarKey(preview) ? AVATARS[preview].label : ''}</p>
          </div>
          <div>
            <label className={`${chipClass} mb-2 justify-start! gap-3 p-3 ${mainDriver?.helmet ? '' : 'cursor-not-allowed! hover:border-b4!'}`}>
              <input
                type="radio"
                name="avatar"
                value={DRIVER_AVATAR}
                defaultChecked={values.avatar === DRIVER_AVATAR}
                disabled={!mainDriver?.helmet}
                className="sr-only"
              />
              <HelmetAvatar avatar={mainDriver?.helmet ?? 'carbonio'} className={`size-14 shrink-0 ${mainDriver?.helmet ? '' : 'opacity-50 grayscale'}`} />
              <span>
                <span className="block font-medium text-c1">Capacete do seu piloto</span>
                <span className="block text-xs">
                  {mainDriver?.helmet ? `${mainDriver.label}. Se trocar de piloto, ele troca junto.` : 'Escolha um piloto principal do grid para liberar.'}
                </span>
              </span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {avatars.map((a) => (
                <label key={a.value} className={`${chipClass} flex-col gap-1 p-2 lg:py-3 ${a.value === 'oro' ? 'col-span-4' : ''}`} title={a.label}>
                  <input type="radio" name="avatar" value={a.value} defaultChecked={values.avatar === a.value} className="sr-only" />
                  <HelmetAvatar avatar={a.value} className="size-12 lg:size-16" />
                  <span className="text-center text-[11px] leading-tight lg:text-xs">{a.value === 'oro' ? `${a.label} · só Prima Ora` : a.label}</span>
                </label>
              ))}
            </div>

            {collection.length > 0 && (
              <div id="colecao" className="mt-5 scroll-mt-20 lg:scroll-mt-6">
                <p className="mb-2 text-sm text-c5">
                  Edições especiais <span className="text-xs">(as que você ganha no bolão são suas para sempre)</span>
                </p>
                <div className="grid gap-2 xl:grid-cols-2">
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
          </div>
        </fieldset>
      </Card>

      <Card id="dados" title="Seus dados">
        <div className="grid gap-x-4 gap-y-6 md:grid-cols-2">
          <div className="flex flex-col gap-2 md:col-span-2">
            <label htmlFor="nickname" className="text-sm text-c5">
              Nickname <span className="text-xs">(aparece para os outros)</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-4 flex items-center text-c5" aria-hidden="true">
                @
              </span>
              <input
                key={version}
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
      </Card>

      <Card id="wec" title="Seu carro no WEC">
        <fieldset aria-labelledby="wec-titulo" className="grid grid-cols-4 gap-2">
          {[{ number: '', label: 'Nenhum' }, ...cars].map((car) => (
            <label key={car.number || 'none'} className={`${chipClass} h-14 flex-col text-center lg:h-16`}>
              <input type="radio" name="wecCar" value={car.number} defaultChecked={(values.wecCar ?? '') === car.number} className="sr-only" />
              {car.number ? <span className="font-mono text-lg text-c1">#{car.number}</span> : <span>Nenhum</span>}
              {car.number && <span className="text-[11px] leading-tight">{car.label}</span>}
            </label>
          ))}
        </fieldset>
      </Card>

      <Card id="emails" title="Novidades por e-mail">
        <div className="flex flex-col gap-4 text-sm text-c5">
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
        </div>
      </Card>

      {/* Barra de salvar: fica no fim do formulário e, quando há algo a dizer (mudança, erro, confirmação),
          gruda no pé da tela para ninguém precisar rolar até ela. */}
      <div
        className={`rounded-2xl border border-b4 bg-b2 p-3 ${
          dirty || pending || confirm || state.error || justSaved
            ? 'sticky bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-10 shadow-[0_0_24px_#000a]'
            : ''
        }`}
      >
        {confirm ? (
          <div role="alert" className="flex flex-col gap-3 p-1 text-sm text-c5">
            <p>
              <strong className="block text-base text-P5">
                Trocar {confirm.from} por {confirm.to}?
              </strong>
              Esta é a sua única troca de {confirm.season}: depois dela, o piloto principal fica até o fim do ano. O capacete
              de {confirm.from} sai da sua conta.
            </p>
            <div className="flex gap-2 max-sm:flex-col">
              <button type="submit" name="confirmDriver" value={confirm.id} className="h-12 flex-1 rounded-xl bg-P4 px-4 font-medium text-c1">
                Confirmar troca e salvar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMain(String(values.favoriteDriver ?? ''))
                  setDirty(true) // o resto do formulário ainda pode ter mudanças
                }}
                className="h-12 flex-1 rounded-xl border border-b4 px-4 font-medium text-c1 transition-colors hover:border-c5"
              >
                Ficar com {confirm.from}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite" className="pl-2 text-sm text-c5">
              {pending ? '' : state.error && !dirty ? (
                <span className="text-P4">{state.error}</span>
              ) : dirty ? (
                <span className="text-P5">Alterações não salvas</span>
              ) : state.ok ? (
                <>
                  <span className="text-P6">Perfil salvo.</span>{' '}
                  <Link href="/" className="whitespace-nowrap underline transition-colors hover:text-c1">
                    Ver na home
                  </Link>
                </>
              ) : (
                'Nenhuma alteração para salvar'
              )}
            </p>
            <button
              type="submit"
              disabled={pending}
              className="h-12 shrink-0 rounded-xl bg-P4 px-8 font-medium text-c1 transition-opacity disabled:opacity-40 max-sm:px-6"
            >
              {pending ? 'Salvando…' : 'Salvar perfil'}
            </button>
          </div>
        )}
      </div>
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
