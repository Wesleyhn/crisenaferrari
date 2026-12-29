'use client'

import { useEffect } from 'react'
import { listenToInstall } from '@/lib/use-install'

// Prepara o site para funcionar como app: liga o service worker (public/sw.js) e escuta o aviso de instalação.
// Fica no layout do site e não desenha nada na tela. O painel (/admin) tem outro layout e fica de fora.
export default function PwaSetup() {
  useEffect(() => {
    // Só no site publicado: em desenvolvimento, um service worker esquecido confunde mais do que ajuda.
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {}) // sem ele o site funciona igual
    }
    return listenToInstall()
  }, [])

  return null
}
