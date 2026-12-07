// Pip and the Lighthouse Lamp — tiny sounds, all synthesised with WebAudio.
// No sound files, no network: a click, an unlock clunk, a match strike and a
// small win chime, each built from oscillators so the game stays offline.
let audioContext = null;

function context() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tone(frequency, duration, type, gainValue, when = 0) {
  const ctx = context();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(gainValue, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playUnlock() {
  tone(180, 0.16, 'square', 0.1);
  tone(120, 0.22, 'square', 0.12, 0.09);
}

export function playStrike() {
  const ctx = context();
  if (!ctx) return;
  const start = ctx.currentTime;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
  noise.connect(gain);
  gain.connect(ctx.destination);
  noise.start(start);
  tone(880, 0.3, 'sine', 0.08, 0.12);
}

export function playWinChime() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((frequency, index) => tone(frequency, 0.5, 'sine', 0.12, index * 0.14));
}

/** Play the sound for a world event mask (EVENT_UNLOCKED, EVENT_LIT, EVENT_WON). */
export function playEvent(event) {
  if (event & 2) {
    playStrike();
    playWinChime();
  } else if (event & 1) {
    playUnlock();
  }
}
