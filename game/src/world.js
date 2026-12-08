// Match simulation: players, ball, AI, goals, restarts, clock.
import { PITCH, GOAL, MATCH_SECONDS, KICKOFF_PAUSE, TEAMS, FORMATION, PLAYER_NAMES, clamp, dist } from './config.js';

const cx = PITCH.x + PITCH.w / 2;
const cy = PITCH.y + PITCH.h / 2;

export function homeSpot(team, slot) {
  const f = FORMATION[slot];
  const fx = team === 0 ? f.x : 1 - f.x;
  return { x: PITCH.x + fx * PITCH.w, y: PITCH.y + f.y * PITCH.h };
}

function makePlayer(team, slot) {
  const spot = homeSpot(team, slot);
  return {
    team, slot, role: FORMATION[slot].role, number: FORMATION[slot].number,
    name: PLAYER_NAMES[team][slot], pace: FORMATION[slot].pace,
    x: spot.x, y: spot.y, vx: 0, vy: 0, face: TEAMS[team].attackDir > 0 ? 0 : Math.PI,
    runPhase: slot * 1.7 + team * 0.9, kickCooldown: 0, celebrate: 0,
  };
}

export function createMatch() {
  const players = [];
  for (let team = 0; team < 2; team++) for (let slot = 0; slot < FORMATION.length; slot++) players.push(makePlayer(team, slot));
  const match = {
    players,
    ball: { x: cx, y: cy, vx: 0, vy: 0, spin: 0, owner: null, lastTouch: null, looseTimer: 0 },
    score: [0, 0], clock: 0, phase: 'kickoff', phaseTimer: KICKOFF_PAUSE,
    kickoffTeam: 0, active: 6, banner: 'KICK OFF', bannerSub: 'Garuda in blue — attack the right-hand goal',
    commentary: 'A packed floodlit bowl, and the final is under way.',
    shots: [0, 0], possession: [0, 0], lastScorer: null, winner: null, seed: 7,
  };
  resetPositions(match, 0);
  return match;
}

export function resetPositions(match, kickoffTeam) {
  for (const p of match.players) {
    const spot = homeSpot(p.team, p.slot);
    p.x = spot.x; p.y = spot.y; p.vx = 0; p.vy = 0; p.celebrate = 0;
    p.face = TEAMS[p.team].attackDir > 0 ? 0 : Math.PI;
  }
  const taker = match.players.find((p) => p.team === kickoffTeam && p.slot === 6);
  taker.x = cx - TEAMS[kickoffTeam].attackDir * 26; taker.y = cy;
  match.ball.x = cx; match.ball.y = cy; match.ball.vx = 0; match.ball.vy = 0;
  match.ball.owner = taker; match.ball.lastTouch = taker;
  match.active = match.players.indexOf(match.players.find((p) => p.team === 0 && p.slot === 6));
}

function goalMouthY(y) { return Math.abs(y - cy) <= GOAL.mouth / 2; }

function setBanner(match, title, sub, commentary) {
  match.banner = title; match.bannerSub = sub;
  if (commentary) match.commentary = commentary;
}

function awardGoal(match, scoringTeam, events) {
  match.score[scoringTeam]++;
  match.lastScorer = match.ball.lastTouch;
  match.phase = 'goal'; match.phaseTimer = 2.6;
  const scorer = match.ball.lastTouch;
  setBanner(match, 'GOAL!',
    `${TEAMS[scoringTeam].name} ${match.score[0]} — ${match.score[1]} ${TEAMS[1].name}`.replace(TEAMS[1].name, TEAMS[1].name),
    scorer ? `${scorer.name} buries it! ${TEAMS[scoringTeam].name} celebrate under the lights.` : 'It is in!');
  match.bannerSub = `GARUDA ${match.score[0]} — ${match.score[1]} VOLCANO`;
  for (const p of match.players) if (p.team === scoringTeam) p.celebrate = 2.4;
  events.push({ type: 'goal', team: scoringTeam });
}

function restartBall(match, kind, team, events) {
  // Throw-in, corner and goal kick all restart from a sensible spot with a banner.
  const dir = TEAMS[team].attackDir;
  let x = cx, y = cy, label = 'RESTART';
  if (kind === 'throw') {
    x = clamp(match.ball.x, PITCH.x + 40, PITCH.x + PITCH.w - 40);
    y = match.ball.y < cy ? PITCH.y + 14 : PITCH.y + PITCH.h - 14;
    label = 'THROW-IN';
  } else if (kind === 'corner') {
    x = dir > 0 ? PITCH.x + PITCH.w - 16 : PITCH.x + 16;
    y = match.ball.y < cy ? PITCH.y + 16 : PITCH.y + PITCH.h - 16;
    label = 'CORNER';
  } else if (kind === 'goalkick') {
    x = dir > 0 ? PITCH.x + PITCH.w - 90 : PITCH.x + 90;
    y = cy; label = 'GOAL KICK';
  }
  const taker = nearestPlayer(match, team, { x, y }, true);
  taker.x = x - dir * 22; taker.y = y;
  match.ball.x = x; match.ball.y = y; match.ball.vx = 0; match.ball.vy = 0;
  match.ball.owner = taker; match.ball.lastTouch = taker;
  match.phase = 'restart'; match.phaseTimer = 0.85;
  setBanner(match, label, `${TEAMS[team].name} to restart`, `${label.toLowerCase()} to ${TEAMS[team].name}.`);
  events.push({ type: 'whistle' });
}

export function nearestPlayer(match, team, point, outfieldOnly = false) {
  let best = null, bestD = Infinity;
  for (const p of match.players) {
    if (p.team !== team) continue;
    if (outfieldOnly && p.role === 'GK') continue;
    const d = dist(p, point);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

export function kickBall(match, player, tx, ty, power, events, kind = 'pass') {
  const dx = tx - match.ball.x, dy = ty - match.ball.y;
  const len = Math.hypot(dx, dy) || 1;
  match.ball.vx = (dx / len) * power;
  match.ball.vy = (dy / len) * power;
  match.ball.owner = null; match.ball.lastTouch = player; match.ball.looseTimer = 0.16;
  player.kickCooldown = 0.35;
  player.face = Math.atan2(dy, dx);
  if (kind === 'shoot') {
    match.shots[player.team]++;
    match.commentary = `${player.name} lets fly!`;
  }
  events.push({ type: 'kick', power });
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const len = Math.hypot(dx, dy);
  if (len < 4) { p.vx *= 0.8; p.vy *= 0.8; return; }
  const s = Math.min(speed, len / Math.max(dt, 0.001));
  p.vx = (dx / len) * s; p.vy = (dy / len) * s;
  p.face = Math.atan2(dy, dx);
}

function aiDecision(match, p, dt, events) {
  const ball = match.ball;
  const dir = TEAMS[p.team].attackDir;
  const goalX = dir > 0 ? PITCH.x + PITCH.w : PITCH.x;
  const ownGoalX = dir > 0 ? PITCH.x : PITCH.x + PITCH.w;

  if (ball.owner === p) {
    // Dribble toward goal, shoot in range, pass when pressed.
    const distGoal = Math.abs(goalX - p.x);
    const presser = nearestPlayer(match, 1 - p.team, p, true);
    const pressed = presser && dist(presser, p) < 74;
    if (distGoal < 300 && Math.abs(p.y - cy) < 190 && p.kickCooldown <= 0) {
      const aimY = cy + (p.y < cy ? 42 : -42);
      kickBall(match, p, goalX + dir * 30, aimY, 640, events, 'shoot');
      return;
    }
    if (pressed && p.kickCooldown <= 0) {
      const mates = match.players.filter((m) => m.team === p.team && m !== p && m.role !== 'GK');
      mates.sort((a, b) => (dir * (b.x - a.x)) - dist(p, b) * 0.4 + dist(p, a) * 0.4);
      const mate = mates[0];
      kickBall(match, p, mate.x + mate.vx * 0.25, mate.y + mate.vy * 0.25, 430, events, 'pass');
      match.commentary = `${p.name} slips it to ${mate.name}.`;
      return;
    }
    moveToward(p, goalX, cy + (p.y - cy) * 0.45, 196 * p.pace, dt);
    return;
  }

  if (p.role === 'GK') {
    const guardX = ownGoalX + (dir > 0 ? 34 : -34);
    const threat = ball.owner && ball.owner.team !== p.team;
    const looseThreat = !ball.owner && Math.abs(ball.x - ownGoalX) < 260;
    const ty = clamp(cy + (ball.y - cy) * 0.62, cy - GOAL.mouth / 2, cy + GOAL.mouth / 2);
    if ((threat || looseThreat) && Math.abs(ball.x - ownGoalX) < 108) {
      moveToward(p, ball.x, ball.y, 300 * p.pace, dt); // rush the ball
    } else {
      moveToward(p, guardX, ty, 235 * p.pace, dt);
    }
    return;
  }

  const ownerTeam = ball.owner ? ball.owner.team : null;
  const myTeamHasBall = ownerTeam === p.team;
  const closest = nearestPlayer(match, p.team, ball, true) === p;
  const secondClosest = (() => {
    const mates = match.players.filter((m) => m.team === p.team && m.role !== 'GK')
      .sort((a, b) => dist(a, ball) - dist(b, ball));
    return mates[1] === p;
  })();

  if (!myTeamHasBall && (closest || (secondClosest && Math.abs(ball.x - ownGoalX) < 420))) {
    moveToward(p, ball.x + ball.vx * 0.12, ball.y + ball.vy * 0.12, 254 * p.pace, dt);
    return;
  }
  // Hold a shifted formation: slide toward the ball, push up in possession.
  const home = homeSpot(p.team, p.slot);
  const shiftX = (ball.x - cx) * 0.34 + (myTeamHasBall ? dir * 46 : -dir * 18);
  const shiftY = (ball.y - cy) * 0.22;
  moveToward(p, clamp(home.x + shiftX, PITCH.x + 24, PITCH.x + PITCH.w - 24),
    clamp(home.y + shiftY, PITCH.y + 24, PITCH.y + PITCH.h - 24), 178 * p.pace, dt);
}

export function stepMatch(match, input, dt) {
  const events = [];
  if (match.phase === 'fulltime') return events;

  if (match.phaseTimer > 0 && match.phase !== 'play') {
    match.phaseTimer -= dt;
    match.clock = Math.min(MATCH_SECONDS, match.clock + dt); // the match clock keeps running
    // Players jog back during celebrations and kickoff pauses.
    for (const p of match.players) {
      if (p.celebrate > 0) { p.celebrate -= dt; p.vx = Math.cos(p.runPhase * 3) * 40; p.vy = -46; }
      else { p.vx *= 0.86; p.vy *= 0.86; }
      p.x = clamp(p.x + p.vx * dt, PITCH.x - 20, PITCH.x + PITCH.w + 20);
      p.y = clamp(p.y + p.vy * dt, PITCH.y - 16, PITCH.y + PITCH.h + 16);
      p.runPhase += dt * 7;
    }
    if (match.phaseTimer <= 0) {
      if (match.phase === 'goal') {
        match.kickoffTeam = 1 - (match.lastScorer ? match.lastScorer.team : 0);
        resetPositions(match, match.kickoffTeam);
        match.phase = 'kickoff'; match.phaseTimer = KICKOFF_PAUSE;
        setBanner(match, 'KICK OFF', `GARUDA ${match.score[0]} — ${match.score[1]} VOLCANO`);
      } else {
        match.phase = 'play'; match.banner = '';
      }
    }
    return events;
  }

  match.clock += dt;
  if (match.clock >= MATCH_SECONDS) {
    match.clock = MATCH_SECONDS;
    match.phase = 'fulltime';
    match.winner = match.score[0] === match.score[1] ? null : (match.score[0] > match.score[1] ? 0 : 1);
    setBanner(match, 'FULL TIME',
      match.winner === null ? 'Honours even under the lights' : `${TEAMS[match.winner].name} lift the Floodlit Cup`,
      match.winner === null ? 'Full time, and nothing could split them.' : `Full time — ${TEAMS[match.winner].name} are champions!`);
    events.push({ type: 'fulltime' });
    return events;
  }

  const ball = match.ball;
  if (ball.owner) match.possession[ball.owner.team] += dt;

  // Human control of the active Garuda player.
  const active = match.players[match.active];
  if (input.switchPlayer) {
    const mates = match.players.filter((p) => p.team === 0 && p.role !== 'GK')
      .sort((a, b) => dist(a, ball) - dist(b, ball));
    const next = mates.find((p) => p !== active) || mates[0];
    match.active = match.players.indexOf(next);
    input.switchPlayer = false;
  }
  const human = match.players[match.active];
  const speed = (input.sprint ? 292 : 222) * human.pace;
  if (input.dx || input.dy) {
    const len = Math.hypot(input.dx, input.dy) || 1;
    human.vx = (input.dx / len) * speed;
    human.vy = (input.dy / len) * speed;
    human.face = Math.atan2(input.dy, input.dx);
  } else { human.vx *= 0.78; human.vy *= 0.78; }

  if (ball.owner === human && human.kickCooldown <= 0) {
    if (input.passTo) {
      kickBall(match, human, input.passTo.x, input.passTo.y, 460, events, 'pass');
      match.commentary = `${human.name} picks the pass.`;
      input.passTo = null;
    } else if (input.pass) {
      const mates = match.players.filter((m) => m.team === 0 && m !== human && m.role !== 'GK');
      const aim = { x: human.x + Math.cos(human.face) * 240, y: human.y + Math.sin(human.face) * 240 };
      mates.sort((a, b) => dist(a, aim) - dist(b, aim));
      kickBall(match, human, mates[0].x + mates[0].vx * 0.2, mates[0].y + mates[0].vy * 0.2, 460, events, 'pass');
      match.commentary = `${human.name} finds ${mates[0].name}.`;
      input.pass = false;
    } else if (input.shoot) {
      const aimY = cy + clamp((human.y - cy) * -0.35, -48, 48);
      kickBall(match, human, PITCH.x + PITCH.w + 34, aimY, 700, events, 'shoot');
      input.shoot = false;
    }
  } else { input.pass = false; input.shoot = false; input.passTo = null; }

  // Tackle: a lunge that wins a loose-ish ball from the carrier.
  if (input.tackle && ball.owner && ball.owner.team === 1 && dist(human, ball.owner) < 58) {
    ball.owner = human; ball.lastTouch = human;
    match.commentary = `${human.name} wins it back with a crunching tackle!`;
    events.push({ type: 'tackle' });
  }
  input.tackle = false;

  for (const p of match.players) {
    p.kickCooldown = Math.max(0, p.kickCooldown - dt);
    if (p !== human) aiDecision(match, p, dt, events);
  }

  // Integrate players with soft separation.
  for (const p of match.players) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.x = clamp(p.x, PITCH.x - 24, PITCH.x + PITCH.w + 24);
    p.y = clamp(p.y, PITCH.y - 18, PITCH.y + PITCH.h + 18);
    const moving = Math.hypot(p.vx, p.vy);
    p.runPhase += dt * (4 + moving * 0.045);
  }
  for (let i = 0; i < match.players.length; i++) {
    for (let j = i + 1; j < match.players.length; j++) {
      const a = match.players[i], b = match.players[j];
      const d = dist(a, b);
      if (d > 0.01 && d < 30) {
        const push = (30 - d) / 2, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
        a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
      }
    }
  }

  // Ball: dribbled at the owner's feet, or rolling free with friction.
  if (ball.owner) {
    const o = ball.owner;
    const tx = o.x + Math.cos(o.face) * 24, ty = o.y + Math.sin(o.face) * 24;
    ball.x += (tx - ball.x) * Math.min(1, dt * 14);
    ball.y += (ty - ball.y) * Math.min(1, dt * 14);
    ball.vx = o.vx; ball.vy = o.vy;
    ball.spin += Math.hypot(o.vx, o.vy) * dt * 0.06;
  } else {
    ball.looseTimer = Math.max(0, ball.looseTimer - dt);
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    const friction = Math.pow(0.32, dt); // rolls out in about two seconds
    ball.vx *= friction; ball.vy *= friction;
    ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.05;

    // Goalposts bounce.
    for (const gx of [PITCH.x, PITCH.x + PITCH.w]) {
      for (const gy of [cy - GOAL.mouth / 2, cy + GOAL.mouth / 2]) {
        if (Math.hypot(ball.x - gx, ball.y - gy) < 11) {
          ball.vx = -ball.vx * 0.72; ball.vy = (ball.y - gy) * 9;
          match.commentary = 'Off the post! So close.';
          events.push({ type: 'post' });
        }
      }
    }

    // Goals and out of bounds.
    if (ball.x > PITCH.x + PITCH.w + 8 && goalMouthY(ball.y)) { awardGoal(match, 0, events); return events; }
    if (ball.x < PITCH.x - 8 && goalMouthY(ball.y)) { awardGoal(match, 1, events); return events; }
    if (ball.y < PITCH.y - 6 || ball.y > PITCH.y + PITCH.h + 6) {
      const team = ball.lastTouch && ball.lastTouch.team === 0 ? 1 : 0;
      restartBall(match, 'throw', team, events); return events;
    }
    if (ball.x < PITCH.x - 6 || ball.x > PITCH.x + PITCH.w + 6) {
      const attackingRight = ball.x > cx;
      const lastTeam = ball.lastTouch ? ball.lastTouch.team : 0;
      const defendingTeam = attackingRight ? 1 : 0;
      if (lastTeam === defendingTeam) restartBall(match, 'corner', 1 - defendingTeam, events);
      else restartBall(match, 'goalkick', defendingTeam, events);
      return events;
    }

    // Pickups, interceptions and goalkeeper saves.
    if (ball.looseTimer <= 0) {
      for (const p of match.players) {
        if (p.kickCooldown > 0.12) continue;
        const reach = p.role === 'GK' ? 47 : 27;
        if (dist(p, ball) < reach) {
          const ballSpeed = Math.hypot(ball.vx, ball.vy);
          if (p.role === 'GK' && ballSpeed > 330 && ball.lastTouch && ball.lastTouch.team !== p.team) {
            // Parried away from danger.
            const dir = TEAMS[p.team].attackDir;
            ball.vx = dir * 330; ball.vy = (ball.y < cy ? -1 : 1) * 240;
            ball.lastTouch = p; ball.looseTimer = 0.22;
            match.commentary = `${p.name} flies across and palms it away!`;
            events.push({ type: 'save' });
          } else {
            ball.owner = p; ball.lastTouch = p;
            if (p.team === 0 && p.role !== 'GK') match.active = match.players.indexOf(p);
            if (p.role === 'GK') {
              // Keeper distributes quickly to a full-back.
              const mate = nearestPlayer(match, p.team, { x: p.x + TEAMS[p.team].attackDir * 260, y: p.y < cy ? PITCH.y + 90 : PITCH.y + PITCH.h - 90 }, true);
              kickBall(match, p, mate.x, mate.y, 520, events, 'pass');
              match.commentary = `${p.name} gathers and launches it.`;
            }
          }
          break;
        }
      }
    }
  }
  return events;
}

export function clockText(match) {
  const minutes = Math.floor((match.clock / MATCH_SECONDS) * 90);
  const seconds = Math.floor(((match.clock / MATCH_SECONDS) * 90 - minutes) * 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
