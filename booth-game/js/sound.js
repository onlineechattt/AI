// Short synthesised sounds. The audio context is created on the first touch,
// because browsers block sound before that.
let ctx;
function note(from, to, length, type = 'sine', delay = 0, volume = 0.18) {
  const t = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}
const sounds = {
  count: () => note(520, 520, 0.12, 'triangle'),
  hit: () => note(420, 980, 0.12, 'triangle'),
  reached: () => note(260, 170, 0.28),
  finish: () => [523, 659, 784].forEach((f, i) => note(f, f, 0.3, 'triangle', i * 0.13)),
};
export function play(name, on) {
  if (!on) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    ctx ??= new Audio();
    if (ctx.state === 'suspended') ctx.resume();
    sounds[name]();
  } catch { /* no audio on this device */ }
}
