// Lets the app open without a connection. Pages come from the network when there is
// one, so a new version shows up on the next load. Built files have a hash in their
// name and never change, so those come from the cache.
const CACHE = 'learncubing-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(
  // Other apps share this address. Only ever touch our own caches.
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('learncubing-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
))

const keep = async (request, response) => {
  if (!response.ok && response.type !== 'opaque') return
  const cache = await caches.open(CACHE)
  await cache.put(request, response)
  const all = await cache.keys()
  // Oldest first. Old versions fall off the end.
  await Promise.all(all.slice(0, Math.max(0, all.length - 60)).map((k) => cache.delete(k)))
}

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  const ours = url.origin === location.origin && url.pathname.startsWith('/learncubing/')
  const font = url.hostname === 'use.typekit.net'
  if (!ours && !font) return
  e.respondWith((async () => {
    const saved = await caches.match(request)
    if (saved && (font || url.pathname.includes('/assets/'))) return saved
    try {
      const fresh = await fetch(request)
      e.waitUntil(keep(request, fresh.clone()))
      return fresh
    } catch (error) {
      if (saved) return saved
      throw error
    }
  })())
})
