// Meadow League — the game loop, input, and the state machine:
// title → kickoff → play → goal → kickoff → … → end.
// The human controls the Amber outfield player nearest the ball;
// everyone else is driven by the AI in ai.js.

import { PITCH, MATCH, clamp, dist } from './config.js';
import { makeBall, kickoffBall, stepBall, dribble, passTo, shootAt } from './physics.js';
import { makeTeam, nearestToBall, bestPassTarget, runSpeed, shotStrength, stepPlayer } from './players.js';
import { aiThink, supportThink } from './ai.js';
import { drawGame } from './render.js';
import { whistle, kick, cheer, unlockAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  phase: 'title', // title | play | goal | end | paused
  amber: makeTeam('amber'),
  teal: makeTeam('teal'),
  ball: makeBall(),
  controlled: null,
  clockLeft: MATCH.duration,
  goalTimer: 0,
  goalText: '',
  winnerText: '',
  shotCharge: 0,
  shooting: false,
  prevPhase: 'play',
};
state.amber.score = 0;
state.teal.score = 0;

// Test hooks: the screenshot script reads these to confirm the game
// really played (a goal scored, the whistle blown, the end reached).
window.__meadow = {
  get state() { return state; },
  get phase() { return state.phase; },
  get score() { return [state.amber.score, state.teal.score]; },
  get clock() { return state.clockLeft; },
};

const keys = {};
let mouse = { x: PITCH.w / 2, y: PITCH.h / 2 };

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  keys[e.key.toLowerCase()] = true;
  unlockAudio();
  if (e.key === 'Enter' && state.phase === 'title') startMatch();
  if (e.key.toLowerCase() === 'p' && (state.phase === 'play' || state.phase === 'paused')) {
    state.prevPhase = state.phase === 'paused' ? 'play' : state.phase;
    state.phase = state.phase === 'paused' ? 'play' : 'paused';
  }
  if (e.key.toLowerCase() === 'r') resetMatch();
  if (e.key === ' ' && state.phase === 'play') doPass();
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('mousedown', (e) => {
  unlockAudio();
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * PITCH.w;
  mouse.y = ((e.clientY - r.top) / r.height) * PITCH.h;
  if (state.phase === 'title') { startMatch(); return; }
  if (state.phase === 'end') { resetMatch(); return; }
  if (state.phase === 'play') doPassToward(mouse.x, mouse.y);
});

function resetMatch() {
  state.amber = makeTeam('amber');
  state.teal = makeTeam('teal');
  state.amber.score = 0; state.teal.score = 0;
  state.clockLeft = MATCH.duration;
  kickoffBall(state.ball);
  state.controlled = nearestToBall(state.amber, state.ball);
  state.phase = 'title';
}

function startMatch() {
  kickoff();
  whistle();
}

function kickoff() {
  kickoffBall(state.ball);
  for (const team of [state.amber, state.teal]) {
    team.players.forEach((p) => {
      p.x = p.home.x; p.y = p.home.y; p.vx = 0; p.vy = 0;
    });
  }
  // Stand the teams off the ball: Amber's striker takes the kickoff
  // at the centre spot, the Amber midfielder drops back, and Teal
  // gives the ball room instead of standing on it.
  if (state.controlled) state.controlled.controlled = false;
  const fw = state.amber.players[4];
  fw.x = PITCH.w / 2; fw.y = PITCH.h / 2;
  state.amber.players[3].x -= 50;
  for (const p of state.teal.players) p.x += 60;
  state.controlled = fw;
  fw.controlled = true;
  state.phase = 'play';
}

function doPass() {
  const c = state.controlled;
  if (!c) return;
  const target = bestPassTarget(state.amber, c, state.ball);
  if (!target) return;
  const lead = 26;
  const tx = target.x + target.vx * lead;
  const ty = target.y + target.vy * lead;
  passTo(state.ball, c, tx, ty);
  kick();
}

function doPassToward(x, y) {
  const c = state.controlled;
  if (!c) return;
  passTo(state.ball, c, x, y);
  kick();
}

function doShoot(power01) {
  const c = state.controlled;
  if (!c) return;
  const goalX = PITCH.w - PITCH.margin;
  const gy = PITCH.h / 2 + (c.y > PITCH.h / 2 ? -34 : 34);
  shootAt(state.ball, c, goalX, gy, power01 * shotStrength(c));
  kick();
}

function update(dt) {
  if (state.phase === 'goal') {
    state.goalTimer -= dt;
    if (state.goalTimer <= 0) kickoff();
    return;
  }
  if (state.phase !== 'play') return;

  state.clockLeft -= dt;
  if (state.clockLeft <= 0) {
    state.clockLeft = 0;
    state.phase = 'end';
    const [a, t] = [state.amber.score, state.teal.score];
    state.winnerText = a > t ? 'Amber Foxes win the Meadow League!'
      : t > a ? 'Teal Herons win the Meadow League!'
      : 'A draw — honours even in the Meadow League!';
    whistle(true);
    return;
  }

  // Who has the ball, roughly: the nearest player within a touch.
  const ball = state.ball;
  let carrier = null;
  for (const team of [state.amber, state.teal]) {
    for (const p of team.players) {
      if (dist(p.x, p.y, ball.x, ball.y) < MATCH.playerRadius + MATCH.ballRadius + 2) carrier = p;
    }
  }

  // Human control: nearest Amber outfield player to the ball.
  const next = nearestToBall(state.amber, ball);
  if (next && next !== state.controlled) {
    if (state.controlled) state.controlled.controlled = false;
    state.controlled = next;
    state.controlled.controlled = true;
  }
  const c = state.controlled;
  if (c) {
    let mx = 0, my = 0;
    if (keys['a'] || keys['arrowleft']) mx -= 1;
    if (keys['d'] || keys['arrowright']) mx += 1;
    if (keys['w'] || keys['arrowup']) my -= 1;
    if (keys['s'] || keys['arrowdown']) my += 1;
    const sprinting = !!(keys['shift'] && c.stamina > 0 && (mx || my));
    const sp = runSpeed(c, sprinting);
    if (mx || my) {
      const len = Math.hypot(mx, my);
      c.vx = (mx / len) * sp; c.vy = (my / len) * sp;
      c.x += c.vx; c.y += c.vy;
    } else { c.vx = 0; c.vy = 0; }
    stepPlayer(c, sprinting);
    // Shooting: hold K to charge, release to shoot.
    if (keys['k']) {
      state.shooting = true;
      state.shotCharge = clamp(state.shotCharge + 0.02, 0, 1);
    } else if (state.shooting) {
      state.shooting = false;
      doShoot(state.shotCharge);
      state.shotCharge = 0;
    }
  }

  // Teammates support; opponents press. supportThink also handles
  // the Amber goalkeeper (it tracks the ball like any keeper).
  state.amber.players.forEach((p, i) => {
    if (p !== c) supportThink(p, i, state.amber, ball, carrier);
  });
  state.teal.players.forEach((p, i) => aiThink(p, i, state.teal, ball, carrier && carrier.team === 'teal'));

  // Teal pressure can win the ball: if a Teal player reaches it while
  // Amber has it, the ball comes loose.
  for (const p of state.teal.players) {
    if (p.role !== 'GK') stepPlayer(p, false);
  }
  for (const p of state.amber.players) {
    if (p !== c && p.role !== 'GK') stepPlayer(p, false);
  }

  // Dribbling: players touching the ball push it along.
  for (const team of [state.amber, state.teal]) {
    for (const p of team.players) dribble(ball, p);
  }

  // Ball physics; a goal ends the play for a celebration.
  const result = stepBall(ball);
  if (result === 'goal-amber') {
    state.amber.score += 1;
    state.goalText = state.amber.score > state.teal.score
      ? `Amber Foxes lead ${state.amber.score}–${state.teal.score}`
      : `Amber Foxes level it — ${state.amber.score}–${state.teal.score}`;
    state.phase = 'goal'; state.goalTimer = 2.5;
    cheer(); whistle();
  } else if (result === 'goal-teal') {
    state.teal.score += 1;
    state.goalText = `GOAL for Teal! ${state.amber.score}–${state.teal.score}`;
    state.phase = 'goal'; state.goalTimer = 2.5;
    cheer(); whistle();
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawGame(ctx, state);
  requestAnimationFrame(loop);
}

// Staged scenes for screenshots (?shot=start|play|goal|end&seed=N).
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  state.amber.score = 0; state.teal.score = 0;
  state.controlled = nearestToBall(state.amber, state.ball);
  applyShot(state, shot, parseInt(params.get('seed') || '1', 10));
} else {
  state.controlled = nearestToBall(state.amber, state.ball);
  if (state.controlled) state.controlled.controlled = true;
}

requestAnimationFrame(loop);
