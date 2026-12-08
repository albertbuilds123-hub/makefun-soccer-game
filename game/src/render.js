// Pocket Cup — render.js
// One clear job: everything the eye sees. The pitch and its markings, the
// stands and the crowd, the two teams, the ball with its shadow, the
// scoreboard and clock, and the banners for goals and full time.

import { BALL, GOAL, PITCH, PLAYER, TEAMS, VIEW } from './config.js';

const CENTRE_X = (PITCH.left + PITCH.right) / 2;
const CENTRE_Y = (PITCH.top + PITCH.bottom) / 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStands(ctx, match, time) {
  // Concrete ring and the crowd inside it.
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(0, 64, VIEW.width, 48);
  ctx.fillRect(0, 650, VIEW.width, 70);
  ctx.fillRect(0, 64, 62, 586);
  ctx.fillRect(1218, 64, 62, 586);
  for (const fan of match.crowd) {
    const jump = match.excitement > 0.55
      ? Math.abs(Math.sin(time * 9 + fan.phase)) * 7 * match.excitement
      : Math.sin(time * 1.4 + fan.phase) * 0.8;
    ctx.fillStyle = fan.colour;
    ctx.beginPath();
    ctx.arc(fan.x, fan.y - jump, fan.size, 0, Math.PI * 2);
    ctx.fill();
  }
  // Advertising boards between the stands and the pitch.
  ctx.fillStyle = '#12233d';
  ctx.fillRect(PITCH.left - 6, PITCH.top - 14, PITCH.right - PITCH.left + 12, 14);
  ctx.fillRect(PITCH.left - 6, PITCH.bottom, PITCH.right - PITCH.left + 12, 14);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 10px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ POCKET CUP ★  EMBERWICK  vs  REEDMARSH', CENTRE_X, PITCH.top - 7);
  ctx.fillText('POCKET CUP — THE SMALL PITCH WITH THE BIG NOISE', CENTRE_X, PITCH.bottom + 7);
}

function drawPitch(ctx) {
  // Mowing stripes, then the white markings.
  const stripes = 12;
  const stripeW = (PITCH.right - PITCH.left) / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3da33d' : '#359636';
    ctx.fillRect(PITCH.left + i * stripeW, PITCH.top, stripeW + 1, PITCH.bottom - PITCH.top);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.right - PITCH.left, PITCH.bottom - PITCH.top);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(CENTRE_X, PITCH.top);
  ctx.lineTo(CENTRE_X, PITCH.bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CENTRE_X, CENTRE_Y, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(CENTRE_X, CENTRE_Y, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes, six-yard boxes and arcs, both ends.
  for (const side of [0, 1]) {
    const x0 = side === 0 ? PITCH.left : PITCH.right;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(x0, x0 + dir * 150), CENTRE_Y - 130, 150, 260);
    ctx.strokeRect(Math.min(x0, x0 + dir * 62), CENTRE_Y - 78, 62, 156);
    ctx.beginPath();
    ctx.arc(x0 + dir * 150, CENTRE_Y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x0 + dir * 104, CENTRE_Y, 58, side === 0 ? -Math.PI / 3 : Math.PI - Math.PI / 3, side === 0 ? Math.PI / 3 : Math.PI + Math.PI / 3);
    ctx.stroke();
  }
  // Corner arcs.
  for (const [cx, cy, a0] of [
    [PITCH.left, PITCH.top, 0], [PITCH.right, PITCH.top, Math.PI / 2],
    [PITCH.right, PITCH.bottom, Math.PI], [PITCH.left, PITCH.bottom, -Math.PI / 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }
}

function drawGoals(ctx) {
  for (const side of [0, 1]) {
    const x0 = side === 0 ? PITCH.left : PITCH.right;
    const dir = side === 0 ? -1 : 1;
    const gx = x0 + dir * GOAL.depth;
    // Net.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(Math.min(x0, gx), CENTRE_Y - GOAL.mouth / 2, GOAL.depth, GOAL.mouth);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = CENTRE_Y - GOAL.mouth / 2 + (i * GOAL.mouth) / 4;
      ctx.beginPath(); ctx.moveTo(Math.min(x0, gx), y); ctx.lineTo(Math.max(x0, gx), y); ctx.stroke();
    }
    for (let i = 0; i <= 3; i++) {
      const x = Math.min(x0, gx) + (i * GOAL.depth) / 3;
      ctx.beginPath(); ctx.moveTo(x, CENTRE_Y - GOAL.mouth / 2); ctx.lineTo(x, CENTRE_Y + GOAL.mouth / 2); ctx.stroke();
    }
    // Posts and crossbar.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x0, CENTRE_Y - GOAL.mouth / 2);
    ctx.lineTo(gx, CENTRE_Y - GOAL.mouth / 2);
    ctx.lineTo(gx, CENTRE_Y + GOAL.mouth / 2);
    ctx.lineTo(x0, CENTRE_Y + GOAL.mouth / 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x0, CENTRE_Y - GOAL.mouth / 2, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x0, CENTRE_Y + GOAL.mouth / 2, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPlayer(ctx, match, p, isControlled, time) {
  const team = TEAMS[p.team];
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(p.x + 2, p.y + PLAYER.radius - 2, PLAYER.radius * 0.95, PLAYER.radius * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  // Controlled-player ring.
  if (isControlled) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER.radius + 6 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Body: kit circle, trim ring, number.
  ctx.fillStyle = team.kit;
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Keeper wears gloves: a pale cap.
  if (p.role === 'keeper') {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(p.x, p.y - PLAYER.radius * 0.45, PLAYER.radius * 0.55, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), p.x, p.y + 1);
  // Facing tick.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + p.faceX * (PLAYER.radius + 5), p.y + p.faceY * (PLAYER.radius + 5));
  ctx.stroke();
  // Stamina arc under the controlled player.
  if (isControlled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER.radius + 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = p.stamina > 30 ? '#7bc96f' : '#ff5a3c';
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER.radius + 11, -Math.PI / 2, -Math.PI / 2 + (p.stamina / 100) * Math.PI * 2);
    ctx.stroke();
  }
}

function drawBall(ctx, match) {
  const ball = match.ball;
  const lift = ball.z;
  // Shadow stays on the grass; the ball rises above it.
  const shadowScale = Math.max(0.45, 1 - lift / 260);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 2, ball.y + BALL.radius - 1, BALL.radius * shadowScale, BALL.radius * 0.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  const bx = ball.x;
  const by = ball.y - lift * 0.9;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(bx, by, BALL.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Pentagon patches so the ball reads at speed.
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.6;
    ctx.beginPath();
    ctx.arc(bx + Math.cos(a) * 6.4, by + Math.sin(a) * 6.4, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawScoreboard(ctx, match) {
  const barW = 560;
  const barX = (VIEW.width - barW) / 2;
  ctx.fillStyle = 'rgba(10,18,32,0.92)';
  roundRect(ctx, barX, 8, barW, 48, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  roundRect(ctx, barX, 8, barW, 48, 10);
  ctx.stroke();
  ctx.textBaseline = 'middle';
  // Home kit chip and name.
  ctx.fillStyle = TEAMS[0].kit;
  roundRect(ctx, barX + 12, 18, 26, 26, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(TEAMS[0].name, barX + 46, 32);
  ctx.fillStyle = TEAMS[1].kit;
  roundRect(ctx, barX + barW - 38, 18, 26, 26, 5);
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.fillText(TEAMS[1].name, barX + barW - 46, 32);
  // Score in the middle, clock beneath it.
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${match.score[0]} — ${match.score[1]}`, VIEW.width / 2, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Verdana, sans-serif';
  const clock = match.phase === 'fulltime' ? 'FULL TIME' : formatClock(match.timeLeft);
  ctx.fillText(clock, VIEW.width / 2, 46);
  // Match label on the left, stamina hint on the right.
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('POCKET CUP · FINAL', 14, 32);
  ctx.textAlign = 'right';
  ctx.fillText(match.phase === 'title' ? 'CLICK OR PRESS ENTER' : 'M SOUND · P PAUSE', VIEW.width - 14, 32);
}

function drawBanner(ctx, title, sub, colour) {
  const w = 620;
  const h = 92;
  const x = (VIEW.width - w) / 2;
  const y = 250;
  ctx.fillStyle = 'rgba(8,14,26,0.88)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.font = 'bold 44px Verdana, sans-serif';
  ctx.fillText(title, VIEW.width / 2, y + 36);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px Verdana, sans-serif';
    ctx.fillText(sub, VIEW.width / 2, y + 70);
  }
}

function drawTitle(ctx, match, time) {
  ctx.fillStyle = 'rgba(6,12,24,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.fillText('POCKET CUP', VIEW.width / 2, 180);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillText('Emberwick Foxes  vs  Reedmarsh Herons', VIEW.width / 2, 232);
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillStyle = '#cfe0f5';
  ctx.fillText('Five-a-side. Two minutes. One small pitch, one very loud crowd.', VIEW.width / 2, 268);
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.fillStyle = `rgba(255,209,102,${pulse.toFixed(2)})`;
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO KICK OFF', VIEW.width / 2, 330);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText('WASD / arrows — move    ·    SHIFT — sprint (stamina ring)    ·    SPACE — shoot / tackle', VIEW.width / 2, 400);
  ctx.fillText('X or CLICK — pass to a team-mate    ·    Q — switch player    ·    R — restart after full time', VIEW.width / 2, 426);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('Passing, pressing, shooting and stamina reward shaping a move — not chasing the ball.', VIEW.width / 2, 470);
}

function drawFullTime(ctx, match) {
  ctx.fillStyle = 'rgba(6,12,24,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const title = match.winner === null ? 'DRAW!' : `${TEAMS[match.winner].name} WIN!`;
  const sub = match.winner === null
    ? `Honours even at ${match.score[0]} — ${match.score[1]}. Run it back?`
    : `${TEAMS[match.winner].town} takes the Pocket Cup, ${match.score[0]} — ${match.score[1]}.`;
  drawBanner(ctx, title, sub, match.winner === null ? '#cfe0f5' : '#ffd166');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText(`Shots  ${TEAMS[0].short} ${match.shotCount[0]} · ${match.shotCount[1]} ${TEAMS[1].short}      Passes  ${TEAMS[0].short} ${match.passes[0]} · ${match.passes[1]} ${TEAMS[1].short}`, VIEW.width / 2, 380);
  const pulse = 0.65 + Math.sin(performance.now() / 250) * 0.35;
  ctx.fillStyle = `rgba(255,209,102,${pulse.toFixed(2)})`;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', VIEW.width / 2, 420);
}

function drawHints(ctx, match) {
  if (match.phase !== 'playing') return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '13px Verdana, sans-serif';
  const controlled = match.players.find((p) => p.team === 0 && p.slot === match.controlled);
  const hint = controlled
    ? `${controlled.name} on the ball — SPACE shoots, X passes, SHIFT sprints`
    : 'WASD to move · SPACE shoot / tackle · X or click to pass';
  ctx.fillText(hint, VIEW.width / 2, VIEW.height - 12);
}

export function render(ctx, match, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#274d2d';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawStands(ctx, match, time);
  drawPitch(ctx);
  drawGoals(ctx);
  // Players, far side first so the near side overlaps naturally.
  const sorted = match.players.slice().sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    drawPlayer(ctx, match, p, p.team === 0 && p.slot === match.controlled && match.phase === 'playing', time);
  }
  drawBall(ctx, match);
  drawScoreboard(ctx, match);
  drawHints(ctx, match);
  if (match.phase === 'title') drawTitle(ctx, match, time);
  if (match.phase === 'goal') {
    drawBanner(ctx, 'GOAL!', `${match.goalScorer} scores for the ${TEAMS[match.goalTeam].name} — ${match.score[0]} — ${match.score[1]}`, '#ffd166');
  }
  if (match.phase === 'kickoff' && match.score[0] + match.score[1] === 0) {
    drawBanner(ctx, 'KICK OFF!', 'Foxes to start — win the ball, shape the move', '#ffffff');
  }
  if (match.phase === 'fulltime') drawFullTime(ctx, match);
}
