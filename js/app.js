// Entry point: start the UI, then register the service worker.

import { init } from './ui.js'

init()

if ('serviceWorker' in navigator) {
  // After the page is interactive — the shell must never wait on the worker.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.warn('Service worker registration failed; offline use disabled.', error)
    })
  })
}
