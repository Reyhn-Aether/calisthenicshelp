// Entry point: start the UI, then register the service worker.
// (js/guard.js, a classic script, runs first and shows an error screen if
// this module graph fails to load or start.)

import { init } from './ui.js'

init()

if ('serviceWorker' in navigator) {
  // After the page is interactive — the shell must never wait on the worker.
  window.addEventListener('load', () => {
    // updateViaCache 'none': the browser always asks the network for sw.js,
    // so a deploy is noticed even while GitHub Pages' HTTP cache is warm.
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((registration) => {
      // An installed app can stay open for days; look for a new version each
      // time it comes back to the front. The new worker reloads the page.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {})
      })
    }).catch((error) => {
      console.warn('Service worker registration failed; offline use disabled.', error)
    })
  })
}
