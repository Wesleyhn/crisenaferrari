'use client'

import { useSyncExternalStore } from 'react'
import { deviceOf, type Device } from './install'

// O Chrome e o Edge avisam quando dá para instalar o site (beforeinstallprompt) e deixam o site abrir a janela
// de instalação depois. O aviso chega uma vez, logo que a página abre, em qualquer página: por isso quem escuta
// é o layout (PwaSetup), e o aviso fica guardado aqui até a pessoa chegar em Minha conta.
// O Safari não tem isso: no iPhone, só a própria pessoa instala, pelo menu Compartilhar.
type InstallPrompt = Event & { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }

let saved: InstallPrompt | null = null
let installed = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function listenToInstall() {
  const onPrompt = (event: Event) => {
    event.preventDefault() // sem isso, o Android cobre o site com uma faixa de instalar
    saved = event as InstallPrompt
    notify()
  }
  const onInstalled = () => {
    saved = null
    installed = true
    notify()
  }
  window.addEventListener('beforeinstallprompt', onPrompt)
  window.addEventListener('appinstalled', onInstalled)
  return () => {
    window.removeEventListener('beforeinstallprompt', onPrompt)
    window.removeEventListener('appinstalled', onInstalled)
  }
}

export async function install() {
  const event = saved
  saved = null // o navegador só aceita abrir a janela uma vez por aviso
  notify()
  await event?.prompt().catch(() => {})
}

export type InstallState = Device | 'button' | 'app' | 'installed'

function readState(): InstallState {
  // navigator.standalone é o jeito antigo do iPhone de dizer que a página abriu pelo ícone.
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  if (standalone) return 'app'
  if (installed) return 'installed'
  if (saved) return 'button'
  return deviceOf(navigator.userAgent, navigator.maxTouchPoints)
}

// null no servidor e na primeira pintura, quando ainda não dá para saber o aparelho.
export const useInstallState = () => useSyncExternalStore<InstallState | null>(subscribe, readState, () => null)
