importScripts('/sw-precache.js')
const CACHE = `waxhaw-connect-${self.__BUILD_ID}`
const SHELL = ['/', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/apple-touch-icon.png', ...self.__PRECACHE]
const ASSETS = new Set(SHELL)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('waxhaw-connect-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return
  const navigation = event.request.mode === 'navigate'
  if (!navigation && !ASSETS.has(url.pathname)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    // Never serve an HTML fallback for JavaScript, fonts, or other assets.
    if (!navigation) return await cache.match(url.pathname) || fetch(event.request)
    try {
      const response = await fetch(event.request)
      if (response.ok) return response
    } catch { /* Offline: use the entry, ignoring view/search params. */ }
    const entry = url.pathname.endsWith('.html') ? url.pathname : '/'
    return await cache.match(entry) || Response.error()
  })())
})
