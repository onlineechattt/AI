// Round counts and the sound setting, kept on this device only.
const KEY = 'lilbulle-booth-game';
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export function createStore(storage, now = () => new Date()) {
  let state = {days: {}, sound: false};
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    if (isObject(saved)) {
      state.sound = saved.sound === true;
      if (isObject(saved.days)) for (const [date, d] of Object.entries(saved.days))
        if (isObject(d)) state.days[date] = {started: Number(d.started) || 0, finished: Number(d.finished) || 0};
    }
  } catch { /* damaged or blocked storage: start fresh */ }

  const save = () => { try { storage.setItem(KEY, JSON.stringify(state)); } catch { /* keep in memory */ } };
  const today = () => {
    const d = now(), two = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  };
  return {
    bump(what) {
      const day = state.days[today()] ??= {started: 0, finished: 0};
      day[what]++;
      save();
    },
    days: () => Object.entries(state.days).sort(([a], [b]) => b.localeCompare(a)).map(([date, d]) => ({date, ...d})),
    clear() { state.days = {}; save(); },
    get sound() { return state.sound; },
    set sound(on) { state.sound = on; save(); },
  };
}
