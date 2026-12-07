// Meadow League — players: who they are, where they stand, how they
// move, and stamina. Sprinting drains stamina; jogging brings it
// back. A tired player runs slower and shoots weaker.

import { PITCH, MATCH, FORMATION, TEAMS, clamp, dist } from './config.js';

export function makeTeam(teamKey) {
  const team = TEAMS[teamKey];
  const players = FORMATION.map((spot, i) => {
    const x = team.attackDir === 1
      ? PITCH.margin + spot.x * (PITCH.w - 2 * PITCH.margin)
      : PITCH.w - PITCH.margin - spot.x * (PITCH.w - 2 * PITCH.margin);
    const y = PITCH.margin + spot.y * (PITCH.h - 2 * PITCH.margin);
    return {
      team: teamKey, num: i + 1, role: spot.role,
      x, y, vx: 0, vy: 0,
      home: { x, y },
      stamina: 100, sprinting: false, controlled: false,
    };
  });
  return { key: teamKey, def: team, players };
}

// Where a player belongs when play resets: their formation spot.
export function formationSpot(teamKey, idx) {
  const team = TEAMS[teamKey];
  const spot = FORMATION[idx];
  const x = team.attackDir === 1
    ? PITCH.margin + spot.x * (PITCH.w - 2 * PITCH.margin)
    : PITCH.w - PITCH.margin - spot.x * (PITCH.w - 2 * PITCH.margin);
  const y = PITCH.margin + spot.y * (PITCH.h - 2 * PITCH.margin);
  return { x, y };
}

// Move a player toward a target point. Returns true when it arrives.
export function moveToward(p, tx, ty, speed, dt = 1) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) { p.vx = 0; p.vy = 0; return true; }
  const s = Math.min(speed, d);
  p.vx = (dx / d) * s; p.vy = (dy / d) * s;
  p.x += p.vx * dt; p.y += p.vy * dt;
  return false;
}

// Apply one frame of motion and stamina for a player who is moving
// under their own power (keyboard or AI). Keeps them on the pitch.
export function stepPlayer(p, sprinting) {
  p.sprinting = sprinting;
  if (sprinting && p.stamina > 0) {
    p.stamina = clamp(p.stamina - MATCH.staminaDrain, 0, 100);
  } else {
    p.stamina = clamp(p.stamina + MATCH.staminaRegen, 0, 100);
  }
  p.x = clamp(p.x, PITCH.margin - 14, PITCH.w - PITCH.margin + 14);
  p.y = clamp(p.y, PITCH.margin - 8, PITCH.h - PITCH.margin + 8);
}

// How fast this player can run right now: sprinting is quick but a
// tired player loses pace and shooting power.
export function runSpeed(p, sprinting) {
  const tired = p.stamina < 30 ? 0.75 : 1;
  return (sprinting ? MATCH.sprintSpeed : MATCH.baseSpeed) * tired;
}

export function shotStrength(p) {
  return p.stamina < 30 ? 0.6 : 1;
}

// The outfield player on a team closest to the ball — the one the
// human controls, and the one the AI presses with.
export function nearestToBall(team, ball) {
  let best = null, bestD = Infinity;
  for (const p of team.players) {
    if (p.role === 'GK') continue;
    const d = dist(p.x, p.y, ball.x, ball.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// The teammate best placed to receive a pass: the one furthest up the
// pitch (toward the opponent's goal) who is not the passer.
export function bestPassTarget(team, passer, ball) {
  const dir = team.def.attackDir;
  let best = null, bestScore = -Infinity;
  for (const p of team.players) {
    if (p === passer || p.role === 'GK') continue;
    const ahead = (p.x - passer.x) * dir;
    const d = dist(p.x, p.y, ball.x, ball.y);
    const score = ahead * 2 - d * 0.4;
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return best;
}
