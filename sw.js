// Offline shell cache.
//
// Bump CACHE whenever the shipped files change — the old cache is dropped on
// activate. Paths are relative so the GitHub Pages project subpath works.

const CACHE = 'calisthenicshelp-v3'

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/ui.js',
  './js/ui/dom.js',
  './js/ui/home.js',
  './js/ui/train.js',
  './js/ui/tree-view.js',
  './js/ui/settings.js',
  './js/ui/sheet.js',
  './js/state.js',
  './js/storage.js',
  './js/trackers.js',
  './js/training.js',
  './js/rules.js',
  './js/progression.js',
  './js/plan.js',
  './js/week.js',
  './js/equipment.js',
  './js/transfer.js',
  './js/tree.js',
  './js/xp.js',
  './js/dates.js',
  './js/data/skills.js',
  './js/data/lines.js',
  './js/data/equipment.js',
  './js/data/default-plan.js',
  './js/data/hangboard.js',
  './js/data/howto.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  if (new URL(request.url).origin !== self.location.origin) return

  // Navigations: network first so a deploy is picked up, falling back to the
  // cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put('./index.html', copy))
          return response
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || Response.error())),
    )
    return
  }

  // Assets: cache first, since a cache bump is what publishes new ones.
  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })
    }),
  )
})
