// Offline shell cache, one complete copy per version.
//
// Bump VERSION whenever any shipped file changes, and list new files in SHELL.
// Paths are relative so the GitHub Pages project subpath works.
//
// Old and new files must never mix (a Phase 1 worker once served the new
// index.html with its own cached Phase 1 scripts, which left a blank page).
// So:
//   - install fetches every shell file fresh from the network (bypassing the
//     HTTP cache) into this version's own cache, all or nothing;
//   - everything, the page included, is served from this version's cache
//     only, never from another version's;
//   - a new version takes over at once (skipWaiting + claim), deletes the old
//     caches, and reloads open pages so they restart on one consistent set.
// Updates are found by the browser re-checking sw.js (registered with
// updateViaCache 'none', and re-checked when the app comes to the front).

const VERSION = 6
const CACHE = `calisthenicshelp-v${VERSION}`
const PREFIX = 'calisthenicshelp-'
const SCOPE = new URL('./', self.location).pathname // '/calisthenicshelp/' on Pages

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/guard.js',
  './js/app.js',
  './js/ui.js',
  './js/ui/dom.js',
  './js/ui/home.js',
  './js/ui/train.js',
  './js/ui/tree-view.js',
  './js/ui/settings.js',
  './js/ui/sheet.js',
  './js/ui/gym.js',
  './js/ui/gym-common.js',
  './js/ui/lift-sheet.js',
  './js/ui/body.js',
  './js/ui/charts.js',
  './js/ui/load.js',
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
  './js/units.js',
  './js/lifting.js',
  './js/gym-plan.js',
  './js/schedule.js',
  './js/body.js',
  './js/data/skills.js',
  './js/data/lines.js',
  './js/data/equipment.js',
  './js/data/default-plan.js',
  './js/data/hangboard.js',
  './js/data/howto.js',
  './js/data/lifts.js',
  './js/data/gym-lines.js',
  './js/data/gym-howto.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    // cache: 'reload' skips the HTTP cache, so a just-deployed file can't be
    // stored as its stale predecessor. addAll fails the install if any file
    // is missing, leaving the previous version in charge.
    await cache.addAll(SHELL.map((url) => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((key) => key.startsWith(PREFIX) && key !== CACHE)
    await Promise.all(old.map((key) => caches.delete(key)))
    await self.clients.claim()
    if (!old.length) return // first install: the open page already matches
    // An upgrade: pages opened under the old version may be running old code
    // against a new page, or the reverse. Restart them on this version. State
    // lives in localStorage, so a running exercise survives the reload.
    // Not awaited: the reload's own request waits for activation to finish,
    // so awaiting it here would deadlock.
    const windows = await self.clients.matchAll({ type: 'window' })
    for (const client of windows) client.navigate(client.url).catch(() => null)
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    // The app page comes from the same cache as its scripts; the query string
    // is ignored so ./?anything still gets the cached shell.
    const isApp = request.mode === 'navigate' && (url.pathname === SCOPE || url.pathname === `${SCOPE}index.html`)
    const hit = isApp
      ? await cache.match('./index.html', { ignoreSearch: true })
      : await cache.match(request)
    if (hit) return hit
    // Not part of the shell (or the cache was cleared): go to the network,
    // and don't store it, so this version's cache stays exactly the shell.
    return fetch(request)
  })())
})
