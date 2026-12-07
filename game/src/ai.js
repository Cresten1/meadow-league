// Meadow League — the brains. Teal Herons press the ball, Amber
// teammates run to support, and both goalkeepers track the ball and
// dive when a shot comes in. One small state machine per player:
// chase the ball, hold a spot, or guard the goal.

import { PITCH, MATCH, clamp, dist } from './config.js';
import { moveToward, runSpeed, formationSpot } from './players.js';

function spotFor(team, idx, ball) {
  const s = formationSpot(team.key, idx, ball);
  // The whole shape slides toward the ball a little, like a real team.
  const pull = 0.18;
  return {
    x: s.x + (ball.x - s.x) * pull * 0.5,
    y: s.y + (ball.y - s.y) * pull,
  };
}

// Goalkeeper: shuffle along the goal line tracking the ball's height,
// and rush out when the ball gets close.
export function keeperThink(p, team, ball) {
  const gx = team.def.attackDir === 1
    ? PITCH.margin + 16
    : PITCH.w - PITCH.margin - 16;
  const d = dist(p.x, p.y, ball.x, ball.y);
  if (d < 130 && Math.abs(ball.vx) > 2) {
    // A shot is coming in: dive at the ball.
    moveToward(p, ball.x, ball.y, MATCH.sprintSpeed);
  } else if (d < 190) {
    moveToward(p, gx + (ball.x - gx) * 0.25, ball.y, MATCH.baseSpeed);
  } else {
    const ty = PITCH.h / 2 + (ball.y - PITCH.h / 2) * 0.45;
    moveToward(p, gx, ty, MATCH.baseSpeed * 0.8);
  }
  p.x = clamp(p.x, PITCH.margin - 10, PITCH.w - PITCH.margin + 10);
}

// Teal outfield: the nearest player presses the ball carrier hard; the
// others hold their shape, shifted toward the ball.
export function aiThink(p, idx, team, ball, hasBall) {
  if (p.role === 'GK') { keeperThink(p, team, ball); return; }
  const isPresser = hasBall
    ? false
    : idx === pressingIndex(team, ball);
  if (isPresser) {
    moveToward(p, ball.x, ball.y, runSpeed(p, true));
  } else {
    const s = spotFor(team, idx, ball);
    moveToward(p, s.x, s.y, runSpeed(p, false));
  }
}

// Which Teal outfield player should press: the closest to the ball.
export function pressingIndex(team, ball) {
  let best = 1, bestD = Infinity;
  team.players.forEach((p, i) => {
    if (p.role === 'GK') return;
    const d = dist(p.x, p.y, ball.x, ball.y);
    if (d < bestD) { bestD = d; best = i; }
  });
  return best;
}

// Amber teammates (not the controlled one): drift to support spots
// ahead of the ball carrier so a pass always has somewhere to go.
export function supportThink(p, idx, team, ball, carrier) {
  if (p.role === 'GK') { keeperThink(p, team, ball); return; }
  const dir = team.def.attackDir;
  const s = spotFor(team, idx, ball);
  // Push the shape up the pitch when Amber has the ball.
  const push = carrier && carrier.team === 'amber' ? 60 * dir : 0;
  moveToward(p, s.x + push, s.y, runSpeed(p, false));
}
