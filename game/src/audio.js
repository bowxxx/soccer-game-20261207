// Procedural WebAudio: crowd bed, whistle, kicks, post, goal roar. No assets.
let ctx = null;
let crowdGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  // Looping filtered noise as the crowd.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.04 * white) / 1.04; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 620; filter.Q.value = 0.5;
  crowdGain = ctx.createGain(); crowdGain.gain.value = 0.045;
  src.connect(filter).connect(crowdGain).connect(ctx.destination);
  src.start();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (!ctx) return;
  const osc = ctx.createOscillator(); const g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}

export function playEvent(event) {
  if (!ctx) return;
  if (event.type === 'kick') tone(120, 0.09, 'sine', 0.16, 55);
  else if (event.type === 'post') tone(1180, 0.35, 'triangle', 0.1, 940);
  else if (event.type === 'save') { tone(300, 0.12, 'sine', 0.12, 180); swellCrowd(0.09); }
  else if (event.type === 'tackle') tone(90, 0.14, 'sawtooth', 0.05, 50);
  else if (event.type === 'whistle') { tone(2350, 0.16, 'square', 0.035); setTimeout(() => tone(2350, 0.22, 'square', 0.035), 190); }
  else if (event.type === 'goal') {
    swellCrowd(0.2);
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 120));
  } else if (event.type === 'fulltime') {
    tone(2350, 0.5, 'square', 0.04);
    setTimeout(() => tone(2350, 0.5, 'square', 0.04), 560);
    setTimeout(() => tone(2350, 0.9, 'square', 0.045), 1120);
    swellCrowd(0.14);
  }
}

function swellCrowd(level) {
  if (!ctx || !crowdGain) return;
  const now = ctx.currentTime;
  crowdGain.gain.cancelScheduledValues(now);
  crowdGain.gain.setValueAtTime(crowdGain.gain.value, now);
  crowdGain.gain.linearRampToValueAtTime(level, now + 0.25);
  crowdGain.gain.exponentialRampToValueAtTime(0.045, now + 3.2);
}
