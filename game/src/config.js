// Floodlit Final — shared constants: pitch geometry, teams, match length.
export const W = 1280;
export const H = 720;

// Playing rectangle inside the stadium bowl.
export const PITCH = { x: 92, y: 118, w: 1096, h: 500 };
export const GOAL = { depth: 34, mouth: 132 }; // goal box depth, mouth height
export const MATCH_SECONDS = 120; // two real minutes shown as a 90-minute clock
export const KICKOFF_PAUSE = 1.15;

export const TEAMS = [
  {
    id: 'home', name: 'GARUDA', short: 'GAR',
    shirt: '#1267d8', shirtDark: '#0a3f8f', trim: '#ffd23f', shorts: '#ffffff',
    socks: '#1267d8', skin: ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#6b3f1d'],
    attackDir: 1, // attacks the right-hand goal
  },
  {
    id: 'away', name: 'VOLCANO', short: 'VOL',
    shirt: '#e63b2e', shirtDark: '#8f1d14', trim: '#ffffff', shorts: '#17202b',
    socks: '#e63b2e', skin: ['#c68642', '#8d5524', '#f1c27d', '#e0ac69', '#a0662c'],
    attackDir: -1,
  },
];

// 7-a-side formations in pitch fractions (x from own goal, y across).
export const FORMATION = [
  { role: 'GK', x: 0.035, y: 0.50, pace: 0.86, number: 1 },
  { role: 'DF', x: 0.20, y: 0.24, pace: 0.94, number: 4 },
  { role: 'DF', x: 0.17, y: 0.58, pace: 0.92, number: 5 },
  { role: 'MF', x: 0.40, y: 0.36, pace: 1.00, number: 8 },
  { role: 'MF', x: 0.42, y: 0.70, pace: 0.98, number: 10 },
  { role: 'FW', x: 0.63, y: 0.30, pace: 1.06, number: 11 },
  { role: 'FW', x: 0.66, y: 0.62, pace: 1.04, number: 9 },
];

export const PLAYER_NAMES = [
  ['Raka', 'Bima', 'Dimas', 'Arka', 'Fajar', 'Rizky', 'Galang'],
  ['Marco', 'Dario', 'Enzo', 'Luca', 'Nico', 'Tomas', 'Ivan'],
];

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function lerp(a, b, t) { return a + (b - a) * t; }
