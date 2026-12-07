// Meadow League — everything you see: the striped pitch and its
// markings, the two goals with nets, the players in their kits, the
// ball with its shadow, and the scoreboard, clock, banners and screens.

import { PITCH, MATCH } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawPitch(ctx) {
  const m = PITCH.margin;
  const w = PITCH.w - 2 * m, h = PITCH.h - 2 * m;
  // Mowing stripes.
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f9e4f' : '#2a8f47';
    ctx.fillRect(m + (w / stripes) * i, m, w / stripes + 1, h);
  }
  // Border and markings.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(m, m, w, h);
  ctx.beginPath(); ctx.moveTo(PITCH.w / 2, m); ctx.lineTo(PITCH.w / 2, m + h); ctx.stroke();
  ctx.beginPath(); ctx.arc(PITCH.w / 2, PITCH.h / 2, 70, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(PITCH.w / 2, PITCH.h / 2, 4, 0, Math.PI * 2); ctx.fill();
  // Penalty boxes and arcs.
  for (const side of [0, 1]) {
    const x0 = side === 0 ? m : PITCH.w - m;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(x0, x0 + dir * 110), PITCH.h / 2 - 105, 110, 210);
    ctx.strokeRect(Math.min(x0, x0 + dir * 46), PITCH.h / 2 - 62, 46, 124);
    ctx.beginPath();
    ctx.arc(x0 + dir * 110, PITCH.h / 2, 62, side === 0 ? -Math.PI / 3 : Math.PI * 2 / 3, side === 0 ? Math.PI / 3 : Math.PI * 4 / 3);
    ctx.stroke();
    // Corner arcs.
    for (const cy of [m, m + h]) {
      ctx.beginPath();
      ctx.arc(side === 0 ? m : m + w, cy, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
}

function drawGoal(ctx, side) {
  const m = PITCH.margin;
  const top = PITCH.h / 2 - PITCH.goalMouth / 2;
  const x0 = side === 0 ? m : PITCH.w - m;
  const dir = side === 0 ? -1 : 1;
  // Net: a pale mesh box behind the line.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(Math.min(x0, x0 + dir * PITCH.goalDepth), top, PITCH.goalDepth, PITCH.goalMouth);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const nx = x0 + dir * (PITCH.goalDepth * i / 4);
    ctx.beginPath(); ctx.moveTo(nx, top); ctx.lineTo(nx, top + PITCH.goalMouth); ctx.stroke();
  }
  for (let i = 1; i < 6; i++) {
    const ny = top + (PITCH.goalMouth * i / 6);
    ctx.beginPath(); ctx.moveTo(x0, ny); ctx.lineTo(x0 + dir * PITCH.goalDepth, ny); ctx.stroke();
  }
  // Posts and crossbar.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x0, top, PITCH.postRadius + 1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x0, top + PITCH.goalMouth, PITCH.postRadius + 1, 0, Math.PI * 2); ctx.fill();
}

function drawPlayer(ctx, p, isControlled) {
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + MATCH.playerRadius - 2, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Shirt.
  ctx.fillStyle = p.team === 'amber' ? '#f5a623' : '#14b8a6';
  ctx.beginPath(); ctx.arc(p.x, p.y, MATCH.playerRadius, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = p.team === 'amber' ? '#7a4d00' : '#0a5c54';
  ctx.stroke();
  // Number.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y + 0.5);
  // Controlled player: ring + stamina bar.
  if (isControlled) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, MATCH.playerRadius + 5, 0, Math.PI * 2); ctx.stroke();
    const bw = 34;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(p.x - bw / 2, p.y + MATCH.playerRadius + 8, bw, 5);
    ctx.fillStyle = p.stamina < 30 ? '#ff5a5a' : '#7CFC9A';
    ctx.fillRect(p.x - bw / 2, p.y + MATCH.playerRadius + 8, bw * (p.stamina / 100), 5);
  }
}

function drawBall(ctx, ball) {
  // Shadow on the grass; it shrinks and separates while the ball rises.
  const lift = ball.z;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 6, 9 - lift * 0.08, 4 - lift * 0.03, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - lift * 1.6;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ball.x, by, MATCH.ballRadius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(ball.x - 2, by - 2, 2.5, 0, Math.PI * 2); ctx.fill();
}

export function drawHUD(ctx, state) {
  const { amber, teal } = state;
  // Scoreboard pill, top centre.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, PITCH.w / 2 - 150, 8, 300, 42, 12); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const clock = fmtClock(state.clockLeft);
  ctx.fillText(`AMB ${amber.score}  —  ${teal.score} TEA    ${clock}`, PITCH.w / 2, 29);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('Amber Foxes vs Teal Herons', PITCH.w / 2, 60);
}

function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function banner(ctx, title, sub) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, PITCH.h / 2 - 70, PITCH.w, 140);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, PITCH.w / 2, PITCH.h / 2 - 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(sub, PITCH.w / 2, PITCH.h / 2 + 30);
}

export function drawGame(ctx, state) {
  drawPitch(ctx);
  for (const p of state.teal.players) drawPlayer(ctx, p, false);
  for (const p of state.amber.players) drawPlayer(ctx, p, p === state.controlled);
  drawBall(ctx, state.ball);
  drawHUD(ctx, state);

  if (state.phase === 'title') {
    ctx.fillStyle = 'rgba(0,20,8,0.72)';
    ctx.fillRect(0, 0, PITCH.w, PITCH.h);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MEADOW LEAGUE', PITCH.w / 2, PITCH.h / 2 - 90);
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Amber Foxes  vs  Teal Herons  •  2-minute match', PITCH.w / 2, PITCH.h / 2 - 40);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8d4';
    ctx.fillText('Move with WASD or arrows — Space passes, hold K to shoot, Shift sprints.', PITCH.w / 2, PITCH.h / 2 + 8);
    ctx.fillText('Click anywhere to pass toward the mouse. First to the most goals wins.', PITCH.w / 2, PITCH.h / 2 + 38);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Click or press Enter to kick off', PITCH.w / 2, PITCH.h / 2 + 92);
  } else if (state.phase === 'goal') {
    banner(ctx, 'GOAL!', state.goalText);
  } else if (state.phase === 'end') {
    ctx.fillStyle = 'rgba(0,20,8,0.78)';
    ctx.fillRect(0, 0, PITCH.w, PITCH.h);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FULL TIME', PITCH.w / 2, PITCH.h / 2 - 70);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`Amber Foxes ${state.amber.score} — ${state.teal.score} Teal Herons`, PITCH.w / 2, PITCH.h / 2 - 8);
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(state.winnerText, PITCH.w / 2, PITCH.h / 2 + 38);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('Press R or click to play again', PITCH.w / 2, PITCH.h / 2 + 88);
  } else if (state.phase === 'paused') {
    banner(ctx, 'PAUSED', 'Press P to carry on');
  }
}
