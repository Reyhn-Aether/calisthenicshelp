// Dev-only UI walk for tools/cdp.ps1 (see tools/ui-walk.steps): seeds synthetic v2 data,
// then taps through every screen and reports horizontal overflow and error cards.
// Run: powershell -File tools/cdp.ps1 -Width 360 -Steps tools/ui-walk.steps -Out <dir>
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const W = window.innerWidth
  const $ = (s) => document.querySelector(s)
  const all = (s) => [...document.querySelectorAll(s)]
  const click = async (s, ms = 250) => { const n = typeof s === 'string' ? $(s) : s; if (!n) throw new Error('missing ' + s); n.click(); await wait(ms) }
  const inScroller = (node) => {
    for (let p = node.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (['auto', 'scroll'].includes(s.overflowX) && p !== document.body && p !== document.documentElement) return true
    }
    return false
  }
  const out = { viewport: W, screens: {}, notes: [] }
  const measure = (name) => {
    const over = []
    for (const node of document.querySelectorAll('body *')) {
      const r = node.getBoundingClientRect()
      if (!r.width || node.closest('.toast')) continue
      if (r.right > W + 0.5 && !inScroller(node)) over.push(`${node.tagName.toLowerCase()}.${[...node.classList].join('.')} right=${Math.round(r.right)}`)
    }
    const errors = all('.fatal h2').map((h) => h.textContent)
    out.screens[name] = `scroll=${document.documentElement.scrollWidth}` + (over.length ? ' OVER ' + over.slice(0, 6).join(', ') : '') + (errors.length ? ' ERR ' + errors.join(', ') : '')
  }
  try {
    await wait(500)
    out.notes.push('notice: ' + ($('.card--notice h2')?.textContent ?? 'NONE'))
    out.notes.push('toast: ' + ($('#toast')?.textContent ?? ''))
    measure('home')
    await click('[data-action="ring"][data-loc="gym"]'); measure('home:gym-setup')
    await click('[data-action="more-loc"][data-loc="gym"]'); measure('more:gym-empty')
    for (let i = 0; i < all('#equipment [data-action="equip"]').length; i++) {
      // Each toggle re-renders, so look the button up again every time.
      const t = all('#equipment [data-action="equip"]')[i]
      if (t.getAttribute('aria-checked') !== 'true') { t.click(); await wait(20) }
    }
    out.notes.push('equipment on: ' + all('#equipment [aria-checked="true"]').length + '/' + all('#equipment [data-action="equip"]').length)
    await wait(200); measure('more:gym-equipped')
    await click('[data-action="tab"][data-tab="train"]'); measure('train:home')
    await click('[data-action="train-loc"][data-loc="gym"]'); measure('train:gym-start')
    out.notes.push('start day: ' + all('.card h2').map((h) => h.textContent).join(' / '))
    await click('[data-action="gym-start"]'); measure('train:gym-session')
    await click('[data-action="gym-begin"]'); measure('gym:active')
    out.notes.push('active: ' + $('.card--active h2')?.textContent + ' formOpen=' + $('.formcues')?.open + ' weight=' + $('.weight__input')?.value)
    const plus = all('[data-action="gym-weight"]').find((b) => Number(b.dataset.delta) > 0)
    if (plus) await click(plus)
    out.notes.push('weight after +: ' + $('.weight__input')?.value)
    await click('[data-action="gym-log-set"]'); measure('gym:rest')
    const c1 = $('[data-rest-until]')?.textContent; await wait(2200); const c2 = $('[data-rest-until]')?.textContent
    out.notes.push(`rest ${c1} -> ${c2}`)
    await click('[data-action="gym-skip-rest"]')
    for (let i = 0; i < 6 && $('[data-action="gym-log-set"]'); i++) {
      await click('[data-action="gym-log-set"]')
      if ($('[data-action="gym-skip-rest"]')) await click('[data-action="gym-skip-rest"]')
    }
    measure('gym:rate')
    await click('[data-action="gym-rate"][data-rating="right"]')
    out.notes.push('logged: ' + all('.slot__done').map((n) => n.textContent).join(' | '))
    measure('gym:after-rate')
    out.notes.push('session: ' + $('#main').innerText.replace(/\s+/g, ' ').slice(0, 500))
    await click('[data-action="lift"]', 400); measure('sheet:lift')
    out.notes.push('sheet: ' + $('#sheetBody h2')?.textContent + ' chart=' + Boolean($('#sheetBody .chart')))
    $('#sheet').close(); await wait(250)
    const begins = all('[data-action="gym-begin"]')
    await click(begins[begins.length - 1])
    if ($('[data-action="gym-interval-start"]')) {
      await click('[data-action="gym-interval-start"]'); await wait(1200); measure('gym:interval')
      out.notes.push('interval: ' + $('.interval')?.textContent)
      await click('[data-action="gym-interval-stop"]'); measure('gym:cardio-result')
      await click('[data-action="gym-rate"][data-rating="easy"]')
    } else {
      out.notes.push('last slot is a lift: ' + $('.card--active h2')?.textContent)
      await click('[data-action="cancel-ex"]')
    }
    await click('[data-action="gym-finish-session"]'); measure('train:gym-after')
    out.notes.push('lifts list rows: ' + all('.liftrow').length + ' sparks: ' + all('.liftrow .spark').length)
    await click('[data-action="tab"][data-tab="home"]')
    $('[name="bodyweight"]').value = '152.4'
    await click('[data-action="body-log"]'); measure('home:body')
    out.notes.push('body chart: ' + Boolean($('#body .chart')) + ' / ' + $('#body .muted')?.textContent)
    await click('[data-action="ring"][data-loc="gym"]'); measure('home:gym')
    out.notes.push('gym ring: ' + $('.ringcard__meta')?.textContent)
    await click('[data-action="more-loc"][data-anchor="backup"]', 400); measure('more:backup-anchor')
    out.notes.push('backup top: ' + Math.round($('#backup').getBoundingClientRect().top))
    await click('[data-action="tab"][data-tab="home"]')
    await click('[data-action="dismiss-migration"]')
    out.notes.push('notice after dismiss: ' + Boolean($('.card--notice')))
    await click('[data-action="tab"][data-tab="tree"]'); measure('tree')
    await click('[data-action="tab"][data-tab="more"]'); await click('[data-action="more-loc"][data-loc="gym"]'); measure('more:gym-final')
    const swap = $('.toggle--swap'); out.notes.push('swap toggle: ' + swap?.textContent)
    await click(swap); out.notes.push('after swap: ' + $('.toggle--swap')?.textContent)
  } catch (e) { out.error = String(e.stack || e) }
  return out
})()
