importScripts('/sw-precache.js')
const CACHE = `waxhaw-connect-${self.__BUILD_ID}`
const SHELL = ['/', '/manifest.webmanifest?v=community1', '/icon.svg?v=community1', '/icon-192.png?v=community1', '/apple-touch-icon.png?v=community1', '/icon-512.png?v=community1', '/icon-maskable-512.png?v=community1', '/favicon.ico', ...self.__PRECACHE]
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
  const asset = ASSETS.has(url.pathname) ? url.pathname : url.pathname + url.search
  if (!navigation && !ASSETS.has(asset)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    // Never serve an HTML fallback for JavaScript, fonts, or other assets.
    if (!navigation) return await cache.match(asset) || fetch(event.request)
    try {
      const response = await fetch(event.request)
      if (response.ok) return response
    } catch { /* Offline: use the entry, ignoring view/search params. */ }
    const entry = url.pathname.endsWith('.html') ? url.pathname : '/'
    return await cache.match(entry) || Response.error()
  })())
})
