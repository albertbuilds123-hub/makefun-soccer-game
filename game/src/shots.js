// Pocket Cup — shots.js
// One clear job: stage the scripted scenes the screenshots are taken from.
// Each shot builds a real match from a seed, then poses it — a kick-off, a
// mid-match attack, a goal celebration and a full-time result — using only the
// game's own state, so every screenshot is a render of the game's own code.

import { createMatch, startMatch } from './world.js';
import { GOAL, PITCH } from './config.js';

const CENTRE_Y = (PITCH.top + PITCH.bottom) / 2;

export function stageShot(name, seed) {
  if (name === 'start') {
    const match = createMatch(seed);
    // Title screen over a lined-up kick-off: both teams in formation.
    return match;
  }

  if (name === 'play') {
    const match = createMatch(seed);
    startMatch(match, null);
    match.phase = 'playing';
    match.timeLeft = 67; // 01:07 on the clock
    match.score = [1, 0];
    // A Foxes attack in full flow: the forward driving at goal, the Herons
    // keeper set, a defender closing in, the ball at the forward's feet.
    const foxes = match.players.filter((p) => p.team === 0);
    const herons = match.players.filter((p) => p.team === 1);
    foxes[4].x = 880; foxes[4].y = 350;
    foxes[3].x = 760; foxes[3].y = 240;
    foxes[2].x = 700; foxes[2].y = 470;
    foxes[1].x = 560; foxes[1].y = 300;
    foxes[0].x = 120; foxes[0].y = CENTRE_Y;
    herons[0].x = 1160; herons[0].y = 350;
    herons[1].x = 980; herons[1].y = 300;
    herons[2].x = 950; herons[2].y = 430;
    herons[3].x = 830; herons[3].y = 470;
    herons[4].x = 620; herons[4].y = 180;
    for (const p of match.players) {
      p.faceX = p.team === 0 ? 1 : -1;
      p.faceY = 0;
      p.vx = 0; p.vy = 0;
    }
    match.ball.owner = foxes[4];
    match.ball.x = 902;
    match.ball.y = 350;
    match.controlled = 4;
    match.shotCount = [4, 2];
    match.passes = [11, 8];
    match.excitement = 0.6;
    return match;
  }

  if (name === 'goal') {
    const match = createMatch(seed);
    startMatch(match, null);
    match.phase = 'goal';
    match.phaseTimer = 1.8;
    match.timeLeft = 41; // 00:41 left, late drama
    match.score = [2, 1];
    match.goalTeam = 0;
    match.goalScorer = 'Ash';
    match.excitement = 1;
    // The ball is in the net; the scorer wheels away, the keeper is beaten.
    const foxes = match.players.filter((p) => p.team === 0);
    const herons = match.players.filter((p) => p.team === 1);
    foxes[4].x = 1010; foxes[4].y = 330;
    foxes[3].x = 900; foxes[3].y = 420;
    foxes[2].x = 820; foxes[2].y = 250;
    foxes[1].x = 640; foxes[1].y = 380;
    foxes[0].x = 130; foxes[0].y = CENTRE_Y;
    herons[0].x = 1180; herons[0].y = 410;
    herons[1].x = 1050; herons[1].y = 300;
    herons[2].x = 990; herons[2].y = 470;
    herons[3].x = 860; herons[3].y = 200;
    herons[4].x = 700; herons[4].y = 520;
    for (const p of match.players) {
      p.faceX = p.team === 0 ? 1 : -1;
      p.faceY = 0;
      p.vx = 0; p.vy = 0;
    }
    match.ball.owner = null;
    match.ball.x = PITCH.right + GOAL.depth - 8;
    match.ball.y = CENTRE_Y - 12;
    match.ball.z = 0;
    match.ball.vx = 0; match.ball.vy = 0; match.ball.vz = 0;
    match.shotCount = [7, 4];
    match.passes = [19, 14];
    return match;
  }

  if (name === 'end') {
    const match = createMatch(seed);
    startMatch(match, null);
    match.phase = 'fulltime';
    match.timeLeft = 0;
    match.score = [3, 2];
    match.winner = 0;
    match.excitement = 0.9;
    match.shotCount = [9, 6];
    match.passes = [27, 21];
    // Both teams applaud the crowd from their own halves.
    for (const p of match.players) {
      p.x = p.homeX;
      p.y = p.homeY;
      p.faceX = 0;
      p.faceY = -1;
      p.vx = 0; p.vy = 0;
    }
    match.ball.owner = null;
    match.ball.x = (PITCH.left + PITCH.right) / 2;
    match.ball.y = CENTRE_Y;
    return match;
  }

  return createMatch(seed);
}
