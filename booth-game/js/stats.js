// Round counts and settings, kept on this device only.
const KEY = 'lilbulle-booth-game';
const MODES = ['care', 'mosquito'];
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export function createStore(storage, now = () => new Date()) {
  const state = {days: {}, sound: false, mode: 'care'};
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    if (isObject(saved)) {
      state.sound = saved.sound === true;
      if (MODES.includes(saved.mode)) state.mode = saved.mode;
      if (isObject(saved.days)) for (const [date, day] of Object.entries(saved.days)) for (const mode of MODES)
        if (isObject(day) && isObject(day[mode]))
          (state.days[date] ??= {})[mode] = {started: Number(day[mode].started) || 0, finished: Number(day[mode].finished) || 0};
    }
  } catch { /* damaged or blocked storage: start fresh */ }

  const save = () => { try { storage.setItem(KEY, JSON.stringify(state)); } catch { /* keep in memory */ } };
  const today = () => {
    const d = now(), two = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  };
  return {
    bump(what, mode) {
      const count = (state.days[today()] ??= {})[mode] ??= {started: 0, finished: 0};
      count[what]++;
      save();
    },
    days: () => Object.entries(state.days).sort(([a], [b]) => b.localeCompare(a))
      .flatMap(([date, day]) => MODES.filter(mode => day[mode]).map(mode => ({date, mode, ...day[mode]}))),
    clear() { state.days = {}; save(); },
    get sound() { return state.sound; },
    set sound(on) { state.sound = on; save(); },
    get mode() { return state.mode; },
    set mode(mode) { state.mode = mode; save(); },
  };
}
