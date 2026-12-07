// Meadow League — ball motion, wall bounces, post bounces, dribbling,
// passing and shooting. The ball also has a little height so a charged
// shot visibly rises: its shadow stays on the grass and grows apart
// from the ball while it is up in the air.

import { PITCH, MATCH, clamp } from './config.js';

export function makeBall() {
  return { x: PITCH.w / 2, y: PITCH.h / 2, vx: 0, vy: 0, z: 0, vz: 0, owner: null };
}

export function kickoffBall(ball) {
  ball.x = PITCH.w / 2; ball.y = PITCH.h / 2;
  ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0; ball.owner = null;
}

// One physics step. Returns 'goal-amber' or 'goal-teal' when the ball
// crosses a goal line inside the mouth, otherwise null.
export function stepBall(ball) {
  ball.x += ball.vx; ball.y += ball.vy;
  ball.vx *= MATCH.friction; ball.vy *= MATCH.friction;
  if (Math.abs(ball.vx) < 0.05) ball.vx = 0;
  if (Math.abs(ball.vy) < 0.05) ball.vy = 0;

  // Height: a shot pops the ball up, gravity pulls it back down.
  if (ball.z > 0 || ball.vz !== 0) {
    ball.z += ball.vz; ball.vz -= 0.35;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
  }

  const m = PITCH.margin;
  const top = m, bottom = PITCH.h - m;
  const left = m, right = PITCH.w - m;
  const mouthTop = PITCH.h / 2 - PITCH.goalMouth / 2;
  const mouthBottom = PITCH.h / 2 + PITCH.goalMouth / 2;

  // Touchlines: bounce.
  if (ball.y < top + MATCH.ballRadius) { ball.y = top + MATCH.ballRadius; ball.vy = Math.abs(ball.vy) * 0.7; }
  if (ball.y > bottom - MATCH.ballRadius) { ball.y = bottom - MATCH.ballRadius; ball.vy = -Math.abs(ball.vy) * 0.7; }

  // Goal mouths: crossing the line inside the mouth is a goal.
  if (ball.x < left - PITCH.goalDepth) {
    if (ball.y > mouthTop && ball.y < mouthBottom) return 'goal-teal';
    ball.x = left - PITCH.goalDepth; ball.vx = Math.abs(ball.vx) * 0.6;
  }
  if (ball.x > right + PITCH.goalDepth) {
    if (ball.y > mouthTop && ball.y < mouthBottom) return 'goal-amber';
    ball.x = right + PITCH.goalDepth; ball.vx = -Math.abs(ball.vx) * 0.6;
  }
  // Goal lines outside the mouth: bounce back in.
  if (ball.x < left + MATCH.ballRadius && (ball.y <= mouthTop || ball.y >= mouthBottom)) {
    ball.x = left + MATCH.ballRadius; ball.vx = Math.abs(ball.vx) * 0.6;
  }
  if (ball.x > right - MATCH.ballRadius && (ball.y <= mouthTop || ball.y >= mouthBottom)) {
    ball.x = right - MATCH.ballRadius; ball.vx = -Math.abs(ball.vx) * 0.6;
  }

  // Posts: little circles at the mouth corners that the ball bounces off.
  for (const py of [mouthTop, mouthBottom]) {
    for (const px of [left, right]) {
      const dx = ball.x - px, dy = ball.y - py;
      const d = Math.hypot(dx, dy);
      const min = MATCH.ballRadius + PITCH.postRadius;
      if (d > 0 && d < min) {
        const nx = dx / d, ny = dy / d;
        ball.x = px + nx * min; ball.y = py + ny * min;
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx -= 2 * dot * nx; ball.vy -= 2 * dot * ny;
        ball.vx *= 0.8; ball.vy *= 0.8;
      }
    }
  }
  return null;
}

// A player running into the ball pushes it along (dribbling). The ball
// picks up a share of the player's velocity and gets nudged out of
// the player's circle so it rolls just ahead of their feet.
export function dribble(ball, p) {
  const dx = ball.x - p.x, dy = ball.y - p.y;
  const d = Math.hypot(dx, dy);
  const min = MATCH.playerRadius + MATCH.ballRadius - 2;
  if (d < min && d > 0) {
    const nx = dx / d, ny = dy / d;
    ball.x = p.x + nx * min; ball.y = p.y + ny * min;
    ball.vx += p.vx * 0.45; ball.vy += p.vy * 0.45;
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > 4.5) { ball.vx *= 4.5 / speed; ball.vy *= 4.5 / speed; }
    ball.owner = p;
    return true;
  }
  return false;
}

// A pass: an aimed impulse toward a point, with a lead so the receiver
// can run onto it.
export function passTo(ball, from, tx, ty) {
  const dx = tx - from.x, dy = ty - from.y;
  const d = Math.hypot(dx, dy) || 1;
  const power = clamp(d / 90, 0.55, 1) * MATCH.passPower;
  ball.vx = (dx / d) * power; ball.vy = (dy / d) * power;
  ball.z = 0; ball.vz = 0; ball.owner = null;
}

// A shot: a strong impulse toward the goal with a little lift so the
// ball rises and its shadow separates from it.
export function shootAt(ball, from, tx, ty, power01) {
  const dx = tx - from.x, dy = ty - from.y;
  const d = Math.hypot(dx, dy) || 1;
  const power = MATCH.shotPower * (0.55 + 0.45 * clamp(power01, 0, 1));
  ball.vx = (dx / d) * power; ball.vy = (dy / d) * power;
  ball.vz = 2.2 + 2.4 * power01;
  ball.owner = null;
}
