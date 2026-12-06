// Start-up guard: the one classic (non-module) script, loaded before the app.
//
// If the ES modules fail to load or throw while starting (a missing file, old
// and new files mixed, a bug), nothing of the app runs, so the error screen
// must not depend on them. This script collects errors from the moment the
// page starts and, if the app hasn't marked itself ready by the load event,
// replaces the page body with a visible error and three ways out: reload,
// repair (drop the offline cache, keep data) and download the saved data.
//
// The app calls window.CalisthenicsGuard.ready() once it has rendered, and
// window.CalisthenicsGuard.fatal(title, detail, error) for errors it can't
// recover from (e.g. saved data from a newer version).

;(function () {
  'use strict'

  var errors = []
  var isReady = false
  var shown = false

  function describe(error) {
    if (!error) return ''
    if (typeof error === 'string') return error
    return String(error.stack || error.message || error)
  }

  window.addEventListener('error', function (event) {
    if (event.target && event.target !== window && (event.target.src || event.target.href)) {
      errors.push('Could not load ' + (event.target.src || event.target.href))
    } else {
      errors.push(describe(event.error) || String(event.message))
    }
  }, true)
  window.addEventListener('unhandledrejection', function (event) {
    errors.push('Unhandled: ' + describe(event.reason))
  })

  function node(tag, className, text) {
    var el = document.createElement(tag)
    if (className) el.className = className
    if (text) el.textContent = text
    return el
  }

  function button(label, primary, onClick) {
    var b = node('button', 'btn btn--block' + (primary ? ' btn--primary' : ''), label)
    b.type = 'button'
    b.addEventListener('click', onClick)
    return b
  }

  /** Download every calisthenicshelp key in localStorage, raw and untouched. */
  function downloadData() {
    var dump = { app: 'calisthenicshelp', kind: 'raw-localStorage', savedAt: new Date().toISOString(), keys: {} }
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i)
        if (key && key.indexOf('calisthenicshelp') === 0) dump.keys[key] = localStorage.getItem(key)
      }
    } catch (e) {
      dump.error = String(e)
    }
    var blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' })
    var a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'calisthenicshelp-backup-raw-' + new Date().toISOString().slice(0, 10) + '.json'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  /** Drop the offline copy and the service worker; saved data is untouched. */
  function repair() {
    var jobs = []
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
        return Promise.all(regs.map(function (r) { return r.unregister() }))
      }))
    }
    if (window.caches && caches.keys) {
      jobs.push(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf('calisthenicshelp') === 0 })
          .map(function (k) { return caches.delete(k) }))
      }))
    }
    Promise.all(jobs).catch(function () {}).then(function () { location.reload() })
  }

  function fatal(title, detail, error) {
    if (shown) return
    shown = true
    var extra = error ? [describe(error)] : []
    var all = extra.concat(errors)
    var card = node('section', 'card fatal')
    card.setAttribute('role', 'alert')
    card.appendChild(node('h2', null, title))
    card.appendChild(node('p', null, detail))
    card.appendChild(node('p', 'fatal__safe', 'Your saved training data has not been changed.'))
    if (all.length) {
      var details = node('details')
      details.appendChild(node('summary', null, 'Technical details'))
      details.appendChild(node('pre', null, all.join('\n\n')))
      card.appendChild(details)
    }
    card.appendChild(button('Reload', true, function () { location.reload() }))
    card.appendChild(button('Repair app (clear offline copy, keep data)', false, repair))
    card.appendChild(button('Download saved data', false, downloadData))

    var main = document.getElementById('main')
    var host = main || document.body
    var view = node('div', 'view')
    view.appendChild(card)
    host.replaceChildren(view)
    var tabs = document.getElementById('tabs')
    if (tabs) tabs.replaceChildren()
  }

  window.CalisthenicsGuard = {
    ready: function () { isReady = true },
    fatal: fatal,
    errors: function () { return errors.slice() },
  }

  // Module scripts run before the load event; if the app hasn't started by
  // then, it never will.
  window.addEventListener('load', function () {
    if (!isReady) {
      fatal('The app couldn’t start',
        'Something went wrong while loading. Try Reload first; if it keeps happening, Repair fetches a fresh copy of the app.')
    }
  })
})()
