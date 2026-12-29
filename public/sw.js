// Service worker: um script que o navegador guarda e roda por trás do site, mesmo sem internet.
// Aqui ele faz uma coisa só: se uma página não abrir por falta de conexão, mostra a tela "sem internet".
// Nada mais é guardado: notícia, palpite e conta vêm sempre do servidor, então ninguém vê dado velho.
//
// Mudou sem-internet.html? Troque o número de CACHE, para os celulares baixarem a versão nova.
const CACHE = 'sem-internet-1'
const OFFLINE = '/sem-internet.html'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(new Request(OFFLINE, { cache: 'reload' }))))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      // O pedido da página sai junto com o service worker, sem esperar ele acordar.
      await self.registration.navigationPreload?.enable()
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  // Só páginas inteiras. O painel, a API e a volta do login seguem direto, sem passar por aqui.
  if (request.mode !== 'navigate' || request.method !== 'GET') return
  if (/^\/(admin|api|auth)(\/|$)/.test(new URL(request.url).pathname)) return

  event.respondWith(
    (async () => {
      try {
        return (await event.preloadResponse) ?? (await fetch(request))
      } catch {
        return (await caches.match(OFFLINE)) ?? Response.error()
      }
    })(),
  )
})
