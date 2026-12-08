// Floodlit Final — boot, frame loop, restart, screenshot mode.
import { createMatch, stepMatch } from './world.js';
import { drawMatch } from './render.js';
import { createInput } from './input.js';
import { ensureAudio, playEvent } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('pitch');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let match = createMatch();
if (shot) applyShot(match, shot);

const input = createInput(canvas, () => match, () => { match = createMatch(); });
window.addEventListener('pointerdown', ensureAudio, { once: false });
window.addEventListener('keydown', ensureAudio);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    // Two half-steps keep tackles and pickups stable at low frame rates.
    for (let i = 0; i < 2; i++) {
      const events = stepMatch(match, input, dt / 2);
      for (const event of events) playEvent(event);
    }
  }
  drawMatch(ctx, match, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
