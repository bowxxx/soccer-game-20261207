// Canvas rendering: stadium bowl, striped pitch, players, HUD, banners.
import { W, H, PITCH, GOAL, TEAMS, clamp } from './config.js';
import { clockText } from './world.js';

const cx = PITCH.x + PITCH.w / 2;
const cy = PITCH.y + PITCH.h / 2;

// Deterministic crowd so every frame (and screenshot) is stable.
function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const CROWD_COLORS = ['#f4d35e', '#ee964b', '#f95738', '#eef6f9', '#7fc8bc', '#3d7ea6', '#f2b8c6', '#cdeac0'];

function drawStadium(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#081826'); sky.addColorStop(0.45, '#0d2b33'); sky.addColorStop(1, '#0a2018');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  // Floodlight glow.
  for (const fx of [150, 1130]) {
    const glow = ctx.createRadialGradient(fx, 46, 8, fx, 46, 330);
    glow.addColorStop(0, 'rgba(255,246,200,0.55)');
    glow.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.fillStyle = glow; ctx.fillRect(fx - 340, 0, 680, 420);
    ctx.fillStyle = '#dfe9ee'; ctx.fillRect(fx - 3, 30, 6, 62);
    ctx.fillStyle = '#fff8d6';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      ctx.beginPath(); ctx.arc(fx - 24 + c * 16, 22 + r * 15, 5.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Crowd tiers around the pitch.
  const tiers = [
    { x: 0, y: 52, w: W, h: 58 }, { x: 0, y: H - 88, w: W, h: 88 },
    { x: 0, y: 110, w: 74, h: H - 198 }, { x: W - 74, y: 110, w: 74, h: H - 198 },
  ];
  ctx.fillStyle = '#132c3d';
  for (const t of tiers) ctx.fillRect(t.x, t.y, t.w, t.h);
  let n = 0;
  for (const t of tiers) {
    for (let y = t.y + 7; y < t.y + t.h - 4; y += 11) {
      for (let x = t.x + 6; x < t.x + t.w - 4; x += 10) {
        n++;
        const bob = Math.sin(time * 3.2 + seeded(n) * 9) * 1.6;
        ctx.fillStyle = CROWD_COLORS[Math.floor(seeded(n * 3) * CROWD_COLORS.length)];
        ctx.globalAlpha = 0.55 + seeded(n * 7) * 0.45;
        ctx.beginPath(); ctx.arc(x + seeded(n * 5) * 4, y + bob, 3.1, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;

  // Advertising boards.
  const boards = ['FLOODLIT FINAL', 'GARUDA', 'VOLCANO', 'MAKE.FUN CUP', '90 MINUTES', 'ONE BALL'];
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  boards.forEach((text, i) => {
    const bx = 92 + i * 183;
    ctx.fillStyle = i % 2 ? '#0b4f8a' : '#f4f7f5';
    ctx.fillRect(bx, PITCH.y - 30, 178, 26);
    ctx.fillStyle = i % 2 ? '#ffffff' : '#0b3d66';
    ctx.fillText(text, bx + 89, PITCH.y - 16);
  });
  boards.forEach((text, i) => {
    const bx = 92 + i * 183;
    ctx.fillStyle = i % 2 ? '#f4f7f5' : '#8f1d14';
    ctx.fillRect(bx, PITCH.y + PITCH.h + 6, 178, 26);
    ctx.fillStyle = i % 2 ? '#5c1710' : '#ffffff';
    ctx.fillText(boards[(i + 3) % boards.length], bx + 89, PITCH.y + PITCH.h + 20);
  });
}

function drawPitch(ctx) {
  // Mowing stripes.
  const stripes = 14;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#1e8a42' : '#23a04c';
    ctx.fillRect(PITCH.x + (PITCH.w / stripes) * i, PITCH.y, PITCH.w / stripes + 1, PITCH.h);
  }
  const sheen = ctx.createLinearGradient(0, PITCH.y, 0, PITCH.y + PITCH.h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,40,16,0.16)');
  ctx.fillStyle = sheen; ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);

  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath(); ctx.moveTo(cx, PITCH.y); ctx.lineTo(cx, PITCH.y + PITCH.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();

  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    // Penalty and six-yard boxes, spot and arc.
    ctx.strokeRect(side === 0 ? gx : gx - 150, cy - 150, 150, 300);
    ctx.strokeRect(side === 0 ? gx : gx - 58, cy - 82, 58, 164);
    ctx.beginPath(); ctx.arc(gx + dir * 108, cy, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(gx + dir * 108, cy, 62, side === 0 ? -0.93 : Math.PI - 0.93, side === 0 ? 0.93 : Math.PI + 0.93);
    ctx.stroke();
    // Corner arcs (quarter circles inside the pitch).
    for (const cornerY of [PITCH.y, PITCH.y + PITCH.h]) {
      const start = side === 0
        ? (cornerY === PITCH.y ? 0 : -Math.PI / 2)
        : (cornerY === PITCH.y ? Math.PI / 2 : Math.PI);
      ctx.beginPath(); ctx.arc(gx, cornerY, 14, start, start + Math.PI / 2); ctx.stroke();
    }
    drawGoal(ctx, gx, dir);
  }
}

function drawGoal(ctx, gx, dir) {
  const top = cy - GOAL.mouth / 2, bottom = cy + GOAL.mouth / 2;
  const backX = gx - dir * GOAL.depth;
  // Net.
  ctx.fillStyle = 'rgba(240,248,255,0.20)';
  ctx.fillRect(Math.min(gx, backX), top, GOAL.depth, GOAL.mouth);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const x = gx - dir * (GOAL.depth / 5) * i;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
  }
  for (let i = 1; i < 9; i++) {
    const y = top + (GOAL.mouth / 9) * i;
    ctx.beginPath(); ctx.moveTo(Math.min(gx, backX), y); ctx.lineTo(Math.max(gx, backX), y); ctx.stroke();
  }
  // Posts and crossbar line.
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bottom); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const y of [top, bottom]) { ctx.beginPath(); ctx.arc(gx, y, 6, 0, Math.PI * 2); ctx.fill(); }
}

function drawPlayer(ctx, p, isActive, hasBall) {
  const team = TEAMS[p.team];
  const bob = Math.abs(Math.sin(p.runPhase)) * 2.2;
  // Shadow.
  ctx.fillStyle = 'rgba(0,30,12,0.35)';
  ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 17, 17, 6, 0, 0, Math.PI * 2); ctx.fill();

  if (isActive) {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 16, 24, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y - 42 - bob); ctx.lineTo(p.x + 8, p.y - 42 - bob); ctx.lineTo(p.x, p.y - 32 - bob);
    ctx.closePath(); ctx.fill();
  }

  ctx.save();
  ctx.translate(p.x, p.y - bob);
  // Legs in stride.
  const stride = Math.sin(p.runPhase) * 9;
  ctx.strokeStyle = team.socks; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-5, 8); ctx.lineTo(-6 + stride * 0.6, 19); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, 8); ctx.lineTo(6 - stride * 0.6, 19); ctx.stroke();
  // Boots.
  ctx.fillStyle = '#14181d';
  ctx.beginPath(); ctx.arc(-6 + stride * 0.6, 20, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6 - stride * 0.6, 20, 4, 0, Math.PI * 2); ctx.fill();
  // Shorts.
  ctx.fillStyle = team.shorts;
  ctx.beginPath(); ctx.roundRect(-11, 2, 22, 11, 4); ctx.fill();
  // Arms.
  const armSwing = Math.cos(p.runPhase) * 6;
  ctx.strokeStyle = team.skin[p.slot % team.skin.length]; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(-18, 4 + armSwing * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(18, 4 - armSwing * 0.5); ctx.stroke();
  // Shirt with a chest band and number.
  const shirtGrad = ctx.createLinearGradient(0, -18, 0, 6);
  shirtGrad.addColorStop(0, team.shirt); shirtGrad.addColorStop(1, team.shirtDark);
  ctx.fillStyle = p.role === 'GK' ? '#f2b705' : shirtGrad;
  ctx.beginPath(); ctx.roundRect(-14, -17, 28, 22, 8); ctx.fill();
  ctx.fillStyle = team.trim; ctx.fillRect(-14, -6, 28, 4);
  ctx.fillStyle = p.role === 'GK' ? '#17202b' : '#ffffff';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), 0, -11);
  // Head and hair.
  ctx.fillStyle = team.skin[p.slot % team.skin.length];
  ctx.beginPath(); ctx.arc(0, -25, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.slot % 3 === 0 ? '#241a12' : '#3a2617';
  ctx.beginPath(); ctx.arc(0, -28.5, 8.2, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.restore();

  if (hasBall) {
    ctx.fillStyle = 'rgba(255,210,63,0.95)';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(p.name.toUpperCase(), p.x, p.y - 52 - bob);
  }
}

function drawBall(ctx, ball) {
  ctx.fillStyle = 'rgba(0,30,12,0.38)';
  ctx.beginPath(); ctx.ellipse(ball.x + 2, ball.y + 8, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  const grad = ctx.createRadialGradient(ball.x - 3, ball.y - 4, 2, ball.x, ball.y, 11);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(1, '#c9d4da');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(ball.x, ball.y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17202b';
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(ball.x + Math.cos(a) * 6, ball.y + Math.sin(a) * 6, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(ball.x, ball.y, 3.2, 0, Math.PI * 2); ctx.fill();
}

function drawHud(ctx, match) {
  // Scoreboard.
  const x = 402, y = 14, w = 476, h = 52;
  ctx.fillStyle = 'rgba(6,18,28,0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = TEAMS[0].shirt; ctx.fillRect(x + 14, y + 13, 26, 26);
  ctx.fillStyle = TEAMS[1].shirt; ctx.fillRect(x + w - 40, y + 13, 26, 26);
  ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('GARUDA', x + 50, y + 27);
  ctx.textAlign = 'right'; ctx.fillText('VOLCANO', x + w - 50, y + 27);
  ctx.textAlign = 'center'; ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText(`${match.score[0]} — ${match.score[1]}`, cx, y + 27);
  // Clock chip.
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.roundRect(cx - 44, y + h + 6, 88, 30, 9); ctx.fill();
  ctx.fillStyle = '#17202b'; ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
  ctx.fillText(clockText(match), cx, y + h + 22);

  // Commentary strip.
  ctx.fillStyle = 'rgba(6,18,28,0.82)';
  ctx.beginPath(); ctx.roundRect(252, H - 44, 776, 34, 10); ctx.fill();
  ctx.fillStyle = '#eafff2'; ctx.font = '600 17px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(match.commentary, cx, H - 26);

  // Shots and possession, small in the corners of the bowl.
  const totalPoss = Math.max(1, match.possession[0] + match.possession[1]);
  const poss = Math.round((match.possession[0] / totalPoss) * 100);
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.textAlign = 'left'; ctx.fillText(`SHOTS ${match.shots[0]} · POSS ${poss}%`, 96, H - 26);
  ctx.textAlign = 'right'; ctx.fillText(`SHOTS ${match.shots[1]} · POSS ${100 - poss}%`, W - 96, H - 26);
}

function drawBanner(ctx, match) {
  if (!match.banner) return;
  const big = match.banner === 'GOAL!' || match.banner === 'FULL TIME';
  ctx.fillStyle = big ? 'rgba(6,18,28,0.55)' : 'rgba(6,18,28,0.34)';
  ctx.fillRect(0, 0, W, H);
  const w = big ? 640 : 440, h = big ? 190 : 128;
  const x = cx - w / 2, y = cy - h / 2 - 30;
  ctx.fillStyle = 'rgba(6,18,28,0.92)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f';
  ctx.font = `900 ${big ? 76 : 46}px "Trebuchet MS", sans-serif`;
  ctx.fillText(match.banner, cx, y + h / 2 - (big ? 30 : 20));
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${big ? 27 : 20}px "Trebuchet MS", sans-serif`;
  ctx.fillText(match.bannerSub, cx, y + h / 2 + (big ? 42 : 30));
  if (match.phase === 'fulltime') {
    ctx.font = '600 18px "Trebuchet MS", sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('Press R for a rematch', cx, y + h + 34);
  }
}

export function drawMatch(ctx, match, time) {
  drawStadium(ctx, time);
  drawPitch(ctx);
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    drawPlayer(ctx, p, match.players[match.active] === p, match.ball.owner === p);
  }
  drawBall(ctx, match.ball);
  drawHud(ctx, match);
  if (match.phase !== 'play') drawBanner(ctx, match);
}

export { clamp };
