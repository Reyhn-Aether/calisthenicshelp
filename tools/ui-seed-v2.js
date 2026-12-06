(() => {
  // Runs in a throwaway headless profile: only synthetic data.
  for (const k of Object.keys(localStorage)) localStorage.removeItem(k)
  const S = (id, day, entries, extra = {}) => ({ id, day, loc: 'home', kind: 'training', planDay: 'd1', closed: true, entries, ...extra })
  const v2 = { schemaVersion: 2, settings: { units: 'lb', category: 'pull' }, training: {
    equipment: { home: { 'pullup-bar': true }, gym: {} },
    plans: { gym: { perWeek: 0, days: [] } },
    sessions: [
      S('p', '2026-11-02', ['push-wall-pushup', 'push-incline-pushup', 'legs-squat', 'core-plank'].map((x, i) => ({ id: 't' + i, exercise: x, mode: 'test', passed: true })), { kind: 'placement', planDay: null }),
      S('a', '2026-11-03', [{ id: 'e1', exercise: 'push-full-pushup', mode: 'timed', completed: true, durationSec: 70, rating: 'right', slot: 0 }]),
    ], activeTimer: null } }
  localStorage.setItem('calisthenicshelp:state', JSON.stringify(v2))
  return 'seeded'
})()
