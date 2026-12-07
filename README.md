# Meadow League

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Cresten1/meadow-league/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Cresten1/meadow-league/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Entered in make.fun's [Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600) bounty. Referral code: mh90zmvx.

An original 2D canvas soccer game for the desktop browser, built from
plain static files — no libraries, no network requests, no audio files.

Amber Foxes (you) vs Teal Herons (AI), 5-a-side, on a marked pitch
with goals and nets. Two-minute match, scoreboard and clock up top.

## How to play

- Move: WASD or arrow keys (you control the Amber player nearest the ball)
- Pass: Space, or click anywhere to pass toward the mouse
- Shoot: hold K to charge, release to shoot
- Sprint: Shift (drains stamina — shown under your player; tired legs run slower and shoot weaker)
- Pause: P — Restart: R — Click or Enter to kick off

## The game

- Ball physics with friction, post bounces and a rising shot (watch the shadow)
- Passing with a lead on the receiver, charged shooting, dribbling
- AI teammates holding shape and running to support; Teal pressing the ball carrier; goalkeepers tracking the ball and diving at shots
- Stamina that drains on sprints and recovers while jogging
- Goal banners with a synthesised crowd cheer, kickoff resets, and a full-time screen with the winner

## Run it

```
node serve.ts
```

Then open http://localhost:8080.

## Files

- `game/index.html` — page, canvas, HUD shell
- `game/src/config.js` — pitch, team and match constants
- `game/src/physics.js` — ball motion, collisions, passing, shooting
- `game/src/players.js` — movement, stamina, formation
- `game/src/ai.js` — pressing, support runs, goalkeeping
- `game/src/render.js` — pitch, players, ball and HUD drawing
- `game/src/audio.js` — synthesised whistles, kicks and crowd cheer
- `game/src/shots.js` — deterministic staged scenes for screenshots
- `game/src/main.js` — game loop, input and the match state machine
- `main.ts` — hands the game and screenshots in with a dossier (kit starter, unchanged)
