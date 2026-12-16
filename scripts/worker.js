const NAME = 'arch-it-__VERSION__'
const ASSETS = __PRECACHE_FILES__
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(NAME)
      .then((cache) =>
        cache.addAll(
          ASSETS.map((path) => new Request(path, { cache: 'reload' })),
        ),
      ),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (
          (key.startsWith('stacktrail-') || key.startsWith('arch-it-')) &&
          key !== NAME
        )
          await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (url.origin !== location.origin || e.request.method !== 'GET') return
  const key = e.request.mode === 'navigate' ? '/index.html' : url.pathname
  if (!ASSETS.includes(key)) return
  e.respondWith(
    caches
      .open(NAME)
      .then(async (cache) => (await cache.match(key)) || fetch(e.request)),
  )
})
