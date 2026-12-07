// Meadow League — staged scenes for screenshots. The game reads
// ?shot=start|play|goal|end&seed=N and jumps straight to a fixed,
// deterministic scene, so every screenshot is stable and repeatable.
// start: kickoff formation. play: mid-play, Amber driving at the
// Teal box. goal: the ball in the net with the goal banner up.
// end: the final whistle screen.

import { PITCH, mulberry32 } from './config.js';
import { formationSpot } from './players.js';

// Put every player back on their formation spot, with a little
// seeded scatter so the scene looks alive instead of lined up.
function resetPositions(state, seed) {
  const rnd = mulberry32(seed);
  for (const team of [state.amber, state.teal]) {
    team.players.forEach((p, i) => {
      const s = formationSpot(team.key, i);
      p.x = s.x + (rnd() - 0.5) * 36;
      p.y = s.y + (rnd() - 0.5) * 36;
      p.vx = 0; p.vy = 0; p.stamina = 60 + rnd() * 40;
    });
  }
}

export function applyShot(state, shot, seed) {
  resetPositions(state, seed);
  const ball = state.ball;
  if (shot === 'start') {
    state.phase = 'title';
    ball.x = PITCH.w / 2; ball.y = PITCH.h / 2;
    ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0;
    state.clockLeft = 120;
  } else if (shot === 'play') {
    state.phase = 'play';
    state.clockLeft = 74;
    // Amber striker has the ball, driving at the Teal box; the Teal
    // keeper is out, a defender is closing in.
    const fw = state.amber.players[4];
    fw.x = PITCH.w - PITCH.margin - 190; fw.y = PITCH.h / 2 - 46;
    ball.x = fw.x + 22; ball.y = fw.y + 6;
    ball.vx = 2.2; ball.vy = 0.4; ball.z = 0; ball.vz = 0;
    const df = state.teal.players[1];
    df.x = fw.x + 96; df.y = fw.y - 30;
    const gk = state.teal.players[0];
    gk.x = PITCH.w - PITCH.margin - 26; gk.y = PITCH.h / 2 + 18;
    state.controlled = fw;
    state.amber.players.forEach((p) => { p.controlled = p === fw; });
  } else if (shot === 'goal') {
    state.phase = 'goal';
    // Hold the banner for the photo: a real goal only shows it for
    // 2.5 seconds before the kickoff (see main.js).
    state.goalTimer = 3600;
    state.clockLeft = 61;
    state.amber.score = 1; state.teal.score = 0;
    state.goalText = 'Amber Foxes take the lead — 1–0';
    // Ball in the back of the Teal net, scorer wheeling away.
    ball.x = PITCH.w - PITCH.margin + 14; ball.y = PITCH.h / 2 - 20;
    ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0;
    const fw = state.amber.players[4];
    fw.x = PITCH.w - PITCH.margin - 120; fw.y = PITCH.h / 2 + 60;
    const gk = state.teal.players[0];
    gk.x = PITCH.w - PITCH.margin - 40; gk.y = PITCH.h / 2 - 60;
  } else if (shot === 'end') {
    state.phase = 'end';
    state.clockLeft = 0;
    state.amber.score = 2; state.teal.score = 1;
    state.winnerText = 'Amber Foxes win the Meadow League!';
    ball.x = PITCH.w / 2; ball.y = PITCH.h / 2;
    ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0;
  }
}
