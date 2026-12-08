// Deterministic screenshot scenes: ?shot=cover|attack|goal|fulltime
// Each poses the real match state so screenshots show the game's own rendering.
import { PITCH } from './config.js';

const cy = PITCH.y + PITCH.h / 2;

function place(match, team, slot, x, y, face = 0) {
  const p = match.players.find((pl) => pl.team === team && pl.slot === slot);
  p.x = x; p.y = y; p.face = face; p.vx = 0; p.vy = 0;
  return p;
}

export function applyShot(match, shot) {
  match.clock = 34 * (120 / 90);
  match.score = [1, 1];
  match.shots = [6, 5];
  match.possession = [52, 48];

  if (shot === 'cover') {
    match.phase = 'play'; match.banner = '';
    match.commentary = 'Galang drives Garuda forward in a level final.';
    const carrier = place(match, 0, 6, 760, cy + 30, 0.15);
    place(match, 0, 5, 820, cy - 150, 0.3);
    place(match, 0, 4, 640, cy + 150, -0.2);
    place(match, 0, 3, 560, cy - 60, 0.1);
    place(match, 1, 2, 880, cy + 70, Math.PI);
    place(match, 1, 1, 900, cy - 90, Math.PI);
    place(match, 1, 0, PITCH.x + PITCH.w - 36, cy, Math.PI);
    match.ball.owner = carrier; match.ball.lastTouch = carrier;
    match.ball.x = carrier.x + 26; match.ball.y = carrier.y + 4;
    match.active = match.players.indexOf(carrier);
  } else if (shot === 'attack') {
    match.phase = 'play'; match.banner = '';
    match.clock = 71 * (120 / 90);
    match.commentary = 'Rizky cuts inside — the whole bowl rises!';
    const carrier = place(match, 0, 5, 940, cy - 120, 0.55);
    place(match, 0, 6, 980, cy + 90, 0.1);
    place(match, 0, 4, 830, cy + 40, 0);
    place(match, 1, 1, 1005, cy - 60, Math.PI - 0.4);
    place(match, 1, 2, 1020, cy + 60, Math.PI + 0.3);
    place(match, 1, 0, PITCH.x + PITCH.w - 30, cy - 26, Math.PI);
    match.ball.owner = carrier; match.ball.lastTouch = carrier;
    match.ball.x = carrier.x + 24; match.ball.y = carrier.y + 14;
    match.active = match.players.indexOf(carrier);
  } else if (shot === 'goal') {
    match.phase = 'goal'; match.phaseTimer = 2.6;
    match.clock = 84 * (120 / 90);
    match.score = [2, 1];
    match.banner = 'GOAL!';
    match.bannerSub = 'GARUDA 2 — 1 VOLCANO';
    match.commentary = 'Galang buries it! Garuda celebrate under the lights.';
    const scorer = place(match, 0, 6, 1010, cy + 40, 0.4);
    scorer.celebrate = 2.4;
    place(match, 0, 5, 950, cy - 60, 0.2).celebrate = 2.4;
    place(match, 0, 4, 900, cy + 130, -0.3).celebrate = 2.4;
    place(match, 1, 0, PITCH.x + PITCH.w - 44, cy + 58, Math.PI);
    match.ball.owner = null; match.ball.lastTouch = scorer;
    match.ball.x = PITCH.x + PITCH.w + 18; match.ball.y = cy - 34;
    match.active = match.players.indexOf(scorer);
  } else if (shot === 'fulltime') {
    match.phase = 'fulltime';
    match.clock = 120;
    match.score = [2, 1];
    match.winner = 0;
    match.banner = 'FULL TIME';
    match.bannerSub = 'GARUDA lift the Floodlit Cup';
    match.commentary = 'Full time — Garuda are champions!';
    const captain = place(match, 0, 4, 640, cy, 0);
    captain.celebrate = 2.4;
    place(match, 0, 6, 720, cy + 70, -0.4).celebrate = 2.4;
    place(match, 0, 5, 700, cy - 80, 0.4).celebrate = 2.4;
    match.ball.owner = null;
    match.ball.x = 640; match.ball.y = cy + 60;
    match.active = match.players.indexOf(captain);
  }
  return match;
}
