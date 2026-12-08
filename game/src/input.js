// Keyboard and mouse input for the human-controlled Garuda player.
export function createInput(canvas, matchRef, onRestart) {
  const keys = new Set();
  const input = { dx: 0, dy: 0, sprint: false, pass: false, shoot: false, tackle: false, switchPlayer: false, passTo: null };

  function refresh() {
    input.dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    input.dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    input.sprint = keys.has('shift');
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    keys.add(key);
    if (key === ' ') input.pass = true;
    if (key === 'k' || key === 'x') input.shoot = true;
    if (key === 'j' || key === 'z') { input.tackle = true; input.switchPlayer = true; }
    if (key === 'r') onRestart();
    refresh();
  });
  window.addEventListener('keyup', (event) => { keys.delete(event.key.toLowerCase()); refresh(); });
  window.addEventListener('blur', () => { keys.clear(); refresh(); });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    const match = matchRef();
    const mates = match.players.filter((p) => p.team === 0 && p.role !== 'GK');
    mates.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    if (match.ball.owner && match.ball.owner.team === 0) input.passTo = { x: mates[0].x, y: mates[0].y };
    else match.active = match.players.indexOf(mates[0]);
  });

  return input;
}
