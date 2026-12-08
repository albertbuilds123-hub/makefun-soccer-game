// Pocket Cup — main.js
// One clear job: run the game. Owns the canvas, the animation loop, the
// screens (title, playing, goal, full time), pause and mute, and the ?shot=
// scenes the screenshots are taken from. The match lives in world.js.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createMatch, startMatch, updateMatch } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '20261207') || 20261207;

const input = createInput(canvas);
const audio = createAudio();

let match = shotName ? stageShot(shotName, seed) : createMatch(seed);
let paused = false;
let lastTime = performance.now();

// A handle for automated play-testing: the state the test driver reads.
window.__pocketCup = {
  get phase() { return match.phase; },
  get score() { return match.score.slice(); },
  get clock() { return match.timeLeft; },
  get winner() { return match.winner; },
  get ball() { return { x: match.ball.x, y: match.ball.y, owner: match.ball.owner ? match.ball.owner.name : null }; },
  get controlled() { const p = match.players.find((pl) => pl.team === 0 && pl.slot === match.controlled); return p ? p.name : null; },
  get shots() { return match.shotCount.slice(); },
  get passes() { return match.passes.slice(); },
};

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (!shotName) {
    if (input.wasPressed('P')) paused = !paused;
    if (input.wasPressed('M')) audio.toggleMute();
    if (input.wasPressed('Enter') || input.mouse.clicked) {
      audio.unlock();
      if (match.phase === 'title') startMatch(match, audio);
      else if (match.phase === 'fulltime') {
        match = createMatch((Date.now() % 2147483647) || 1);
        startMatch(match, audio);
      }
    }
    if (input.wasPressed('R') && match.phase === 'fulltime') {
      match = createMatch((Date.now() % 2147483647) || 1);
      startMatch(match, audio);
    }
    if (!paused && match.phase !== 'title') {
      updateMatch(match, input, audio, dt);
    }
    // The crowd follows the ball: louder when the play is near a goal.
    const nearGoal = Math.min(
      Math.abs(match.ball.x - 70),
      Math.abs(match.ball.x - 1210),
    );
    audio.setCrowd(match.phase === 'goal' ? 1 : Math.max(0, 1 - nearGoal / 500));
  }

  render(ctx, match, now / 1000);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
