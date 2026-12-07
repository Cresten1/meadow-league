// Meadow League — all sound is synthesised with WebAudio: no audio
// files, no network. A whistle is two tones, a kick is a low thump,
// and a crowd cheer is filtered noise that swells and fades.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() { ac(); }
export function setMuted(m) { muted = m; }

function tone(freq, dur, type = 'sine', gain = 0.15, when = 0) {
  const c = ac(); if (!c || muted) return;
  const t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

// Referee's whistle: two sharp blasts.
export function whistle(long = false) {
  tone(2200, long ? 0.7 : 0.25, 'square', 0.06);
  tone(2200, long ? 0.7 : 0.25, 'square', 0.06, long ? 0.8 : 0.3);
}

// A kicked ball: a short low thump.
export function kick() {
  const c = ac(); if (!c || muted) return;
  const t = c.currentTime;
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(160, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.12);
  g.gain.setValueAtTime(0.35, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + 0.16);
}

// Crowd cheer: white noise through a band-pass filter, swelling up
// and fading away over about two seconds.
export function cheer() {
  const c = ac(); if (!c || muted) return;
  const dur = 2.0;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const filt = c.createBiquadFilter();
  filt.type = 'bandpass'; filt.frequency.value = 900; filt.Q.value = 0.6;
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.25);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filt).connect(g).connect(c.destination);
  src.start(t); src.stop(t + dur);
}
