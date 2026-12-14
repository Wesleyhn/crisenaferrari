'use client'

import { useEffect, useState } from 'react'
import { useSignedIn } from './use-signed-in'

// Guardado na memória da aba: o cabeçalho é montado de novo a cada página,
// mas a pergunta "sou da equipe?" vai ao servidor uma vez só por visita.
let cached: Promise<boolean> | null = null

const askServer = () =>
  fetch('/api/me/painel', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : { staff: false }))
    .then((body: { staff?: boolean }) => Boolean(body.staff))
    .catch(() => false)

// O torcedor logado é ADM? Só para a interface: o /admin tem o próprio login.
export function useStaff() {
  const signedIn = useSignedIn()
  const [staff, setStaff] = useState(false)

  useEffect(() => {
    if (!signedIn) return
    let active = true
    cached ??= askServer()
    cached.then((value) => active && setStaff(value))
    return () => {
      active = false
    }
  }, [signedIn])

  return signedIn && staff
}
