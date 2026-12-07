// Meadow League — pitch, team and match constants, plus a tiny seeded
// random generator so screenshot scenes are identical every run.

export const PITCH = {
  w: 960,
  h: 600,
  margin: 40,        // grass border around the marked pitch
  goalDepth: 26,     // how far the net sticks out past the goal line
  goalMouth: 150,    // height of the goal opening
  postRadius: 5,
};

export const MATCH = {
  duration: 120,     // match length in seconds of play
  playersPerTeam: 5,
  ballRadius: 9,
  playerRadius: 14,
  friction: 0.985,   // ball slowdown per frame at 60fps
  baseSpeed: 2.6,
  sprintSpeed: 3.9,
  staminaDrain: 0.9, // per frame while sprinting
  staminaRegen: 0.35,// per frame while jogging
  shotPower: 11,
  passPower: 7,
};

export const TEAMS = {
  amber: {
    key: 'amber', name: 'Amber Foxes', short: 'AMB',
    shirt: '#f5a623', trim: '#7a4d00', socks: '#f5a623',
    attackDir: 1, // attacks the right-hand goal
  },
  teal: {
    key: 'teal', name: 'Teal Herons', short: 'TEA',
    shirt: '#14b8a6', trim: '#0a5c54', socks: '#14b8a6',
    attackDir: -1, // attacks the left-hand goal
  },
};

// Formation spots, as fractions across the pitch from the team's own
// goal (x) and from the top touchline (y). 1-2-1-1: keeper, two
// defenders, one midfielder, one striker.
export const FORMATION = [
  { role: 'GK', x: 0.045, y: 0.50 },
  { role: 'DF', x: 0.26, y: 0.27 },
  { role: 'DF', x: 0.26, y: 0.73 },
  { role: 'MF', x: 0.50, y: 0.50 },
  { role: 'FW', x: 0.72, y: 0.50 },
];

// Deterministic random: same seed, same scatter, every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
