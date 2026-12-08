// Pocket Cup — world.js
// One clear job: the match itself. Players, the ball, possession, the AI that
// runs both teams, goals, the clock and the crowd. It knows nothing about
// pixels or keys; main.js feeds it input and render.js draws what it holds.

import { BALL, FORMATION, GOAL, KICKOFF_PAUSE_SECONDS, GOAL_PAUSE_SECONDS, MATCH_SECONDS, PITCH, PLAYER, TEAMS } from './config.js';
import { mulberry32, range } from './random.js';

const CENTRE_Y = (PITCH.top + PITCH.bottom) / 2;
const GRAVITY = 1100;
const TICK = 1 / 60;

function formationSpot(team, slot, ballX) {
  const f = FORMATION[slot];
  const xFrac = team === 0 ? f.x : 1 - f.x;
  // The whole shape leans toward the ball, so the team moves as a unit.
  const lean = ((ballX - PITCH.left) / (PITCH.right - PITCH.left) - 0.5) * 0.16;
  const x = PITCH.left + (xFrac + lean) * (PITCH.right - PITCH.left);
  const y = PITCH.top + f.y * (PITCH.bottom - PITCH.top);
  return { x, y };
}

function makePlayer(match, team, slot) {
  const spot = formationSpot(team, slot, (PITCH.left + PITCH.right) / 2);
  return {
    team,
    slot,
    role: FORMATION[slot].role,
    name: TEAMS[team].players[slot],
    number: slot === 0 ? 1 : slot + 1,
    x: spot.x,
    y: spot.y,
    homeX: spot.x,
    homeY: spot.y,
    vx: 0,
    vy: 0,
    faceX: team === 0 ? 1 : -1,
    faceY: 0,
    stamina: 100,
    tackleTimer: 0,
    thinkTimer: Math.random() * 0.2,
    targetX: spot.x,
    targetY: spot.y,
  };
}

export function createMatch(seed) {
  const rng = mulberry32(seed);
  const match = {
    seed,
    rng,
    phase: 'title', // title | playing | goal | kickoff | fulltime
    phaseTimer: 0,
    timeLeft: MATCH_SECONDS,
    score: [0, 0],
    goalScorer: null,
    goalTeam: -1,
    winner: null,
    players: [],
    ball: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, owner: null, lastTouch: 0 },
    controlled: 3, // index into the home team's players
    crowd: [],
    excitement: 0.25,
    shotCount: [0, 0],
    passes: [0, 0],
  };
  for (let team = 0; team < 2; team++) {
    for (let slot = 0; slot < 5; slot++) match.players.push(makePlayer(match, team, slot));
  }
  // The crowd fills the stands on all four sides of the pitch.
  const colours = ['#e8452c', '#2b7de9', '#f2c14e', '#f5f0e6', '#7bc96f', '#b565d8', '#f28c28', '#3ddbd9', '#ff6b9d', '#8a5a2b'];
  for (let i = 0; i < 520; i++) {
    const side = Math.floor(rng() * 4);
    let x;
    let y;
    if (side === 0) { x = range(rng, 66, 1214); y = range(rng, 70, 102); }
    else if (side === 1) { x = range(rng, 66, 1214); y = range(rng, 652, 712); }
    else if (side === 2) { x = range(rng, 8, 60); y = range(rng, 110, 646); }
    else { x = range(rng, 1220, 1272); y = range(rng, 110, 646); }
    match.crowd.push({ x, y, colour: colours[Math.floor(rng() * colours.length)], phase: rng() * Math.PI * 2, size: range(rng, 3, 5.5) });
  }
  resetKickoff(match, 0);
  return match;
}

export function teamPlayers(match, team) {
  return match.players.filter((p) => p.team === team);
}

export function ballOwner(match) {
  return match.ball.owner;
}

function goalX(team) {
  // The goal the given team attacks.
  return team === 0 ? PITCH.right : PITCH.left;
}

function ownGoalX(team) {
  return team === 0 ? PITCH.left : PITCH.right;
}

function resetKickoff(match, kickoffTeam) {
  const cx = (PITCH.left + PITCH.right) / 2;
  for (const p of match.players) {
    const spot = formationSpot(p.team, p.slot, cx);
    p.x = spot.x;
    p.y = spot.y;
    p.vx = 0;
    p.vy = 0;
    p.faceX = p.team === 0 ? 1 : -1;
    p.faceY = 0;
    p.tackleTimer = 0;
  }
  const taker = teamPlayers(match, kickoffTeam)[4]; // the forward takes it
  taker.x = cx - (kickoffTeam === 0 ? 26 : -26);
  taker.y = CENTRE_Y;
  const partner = teamPlayers(match, kickoffTeam)[3];
  partner.x = cx + (kickoffTeam === 0 ? 30 : -30);
  partner.y = CENTRE_Y;
  match.ball.x = cx;
  match.ball.y = CENTRE_Y;
  match.ball.z = 0;
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.ball.vz = 0;
  match.ball.owner = taker;
  match.ball.lastTouch = kickoffTeam;
  match.controlled = kickoffTeam === 0 ? 4 : 3;
}

function nearestToBall(match, team) {
  let best = null;
  let bestD = Infinity;
  for (const p of teamPlayers(match, team)) {
    const d = Math.hypot(p.x - match.ball.x, p.y - match.ball.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

function distanceToGoal(ball, team) {
  return Math.hypot(goalX(team) - ball.x, CENTRE_Y - ball.y);
}

function opponentsNear(match, player, radius) {
  let count = 0;
  for (const p of match.players) {
    if (p.team !== player.team && Math.hypot(p.x - player.x, p.y - player.y) < radius) count++;
  }
  return count;
}

function steer(player, tx, ty, speed, dt) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) {
    player.vx *= 0.8;
    player.vy *= 0.8;
    return;
  }
  const want = Math.min(speed, d * 6);
  player.vx += ((dx / d) * want - player.vx) * Math.min(1, dt * 10);
  player.vy += ((dy / d) * want - player.vy) * Math.min(1, dt * 10);
  if (Math.hypot(player.vx, player.vy) > 4) {
    player.faceX = player.vx / Math.hypot(player.vx, player.vy);
    player.faceY = player.vy / Math.hypot(player.vx, player.vy);
  }
}

function clampToPitch(p) {
  p.x = Math.max(PITCH.left + PLAYER.radius, Math.min(PITCH.right - PLAYER.radius, p.x));
  p.y = Math.max(PITCH.top + PLAYER.radius, Math.min(PITCH.bottom - PLAYER.radius, p.y));
}

function passBall(match, passer, aimX, aimY, audio) {
  const mates = teamPlayers(match, passer.team).filter((p) => p !== passer);
  let best = null;
  let bestScore = -Infinity;
  const dirX = aimX - passer.x;
  const dirY = aimY - passer.y;
  const dirLen = Math.hypot(dirX, dirY) || 1;
  for (const mate of mates) {
    const mx = mate.x + mate.vx * PLAYER.passLead - passer.x;
    const my = mate.y + mate.vy * PLAYER.passLead - passer.y;
    const dist = Math.hypot(mx, my) || 1;
    const align = (mx * dirX + my * dirY) / (dist * dirLen);
    const open = 1 - Math.min(1, opponentsNear(match, mate, 70) / 2);
    const score = align * 2 + open * 1.2 - dist / 900;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  if (!best) return;
  const tx = best.x + best.vx * PLAYER.passLead;
  const ty = best.y + best.vy * PLAYER.passLead;
  const dist = Math.hypot(tx - passer.x, ty - passer.y);
  const speed = Math.min(BALL.maxPassSpeed, 320 + dist * 0.9);
  match.ball.vx = ((tx - passer.x) / dist) * speed;
  match.ball.vy = ((ty - passer.y) / dist) * speed;
  match.ball.vz = 40;
  match.ball.owner = null;
  match.ball.lastTouch = passer.team;
  match.passes[passer.team]++;
  if (audio) audio.pass();
  if (passer.team === 0) match.controlled = best.slot;
}

function shootBall(match, shooter, aimY, audio) {
  const gx = goalX(shooter.team);
  const dx = gx - shooter.x;
  const dy = aimY - shooter.y;
  const dist = Math.hypot(dx, dy) || 1;
  const power = Math.min(1, 0.55 + dist / 700);
  const speed = BALL.maxShotSpeed * power;
  match.ball.vx = (dx / dist) * speed;
  match.ball.vy = (dy / dist) * speed;
  match.ball.vz = 150 + power * 130; // a shot rises off the boot
  match.ball.owner = null;
  match.ball.lastTouch = shooter.team;
  match.shotCount[shooter.team]++;
  if (audio) audio.kick(power);
  if (shooter.team === 0) {
    // The shooter stays controlled until someone else takes the ball.
    match.controlled = shooter.slot;
  }
}

function tackle(match, tackler, audio) {
  const owner = match.ball.owner;
  if (!owner || owner.team === tackler.team) return;
  if (tackler.tackleTimer > 0) return;
  tackler.tackleTimer = PLAYER.tackleCooldown;
  if (Math.hypot(owner.x - tackler.x, owner.y - tackler.y) > PLAYER.tackleRange) return;
  if (match.rng() < PLAYER.stealChance) {
    match.ball.owner = tackler;
    match.ball.lastTouch = tackler.team;
    if (tackler.team === 0) match.controlled = tackler.slot;
    if (audio) audio.pass();
  } else {
    // A mistimed tackle knocks the tackler off balance for a beat.
    tackler.vx = -tackler.vx * 0.4;
    tackler.vy = -tackler.vy * 0.4;
  }
}

function aiDecide(match, player, dt) {
  player.thinkTimer -= dt;
  const ball = match.ball;
  const owner = ball.owner;
  const myGoal = ownGoalX(player.team);
  const theirGoal = goalX(player.team);

  if (player.role === 'keeper') {
    // Track the ball along the line; rush out only when it is loose and close.
    const ballThreat = owner && owner.team !== player.team
      ? Math.hypot(ball.x - myGoal, ball.y - CENTRE_Y)
      : Infinity;
    const looseClose = !owner && Math.hypot(ball.x - myGoal, ball.y - CENTRE_Y) < 190;
    if (looseClose || ballThreat < 130) {
      player.targetX = ball.x + (myGoal < ball.x ? -8 : 8);
      player.targetY = ball.y;
    } else {
      player.targetX = myGoal + (player.team === 0 ? 26 : -26);
      player.targetY = CENTRE_Y + (ball.y - CENTRE_Y) * 0.32;
    }
    if (player.thinkTimer <= 0) {
      player.thinkTimer = 0.25;
      // A keeper with the ball clears it upfield.
      if (owner === player) {
        const mate = teamPlayers(match, player.team)[3];
        passBall(match, player, mate.x, mate.y, null);
      }
    }
    return;
  }

  if (owner === player) {
    // I have the ball: drive at goal, pass when pressed, shoot when close.
    if (player.thinkTimer <= 0) {
      player.thinkTimer = 0.12;
      const distGoal = distanceToGoal(ball, player.team);
      const pressed = opponentsNear(match, player, 68);
      if (distGoal < 270 && match.rng() < 0.75) {
        const aimY = CENTRE_Y + (match.rng() - 0.5) * (GOAL.mouth - 40);
        shootBall(match, player, aimY, null);
        return;
      }
      if (pressed > 0 && match.rng() < 0.7) {
        const mates = teamPlayers(match, player.team).filter((p) => p !== player);
        const open = mates.sort((a, b) => opponentsNear(match, a, 70) - opponentsNear(match, b, 70))[0];
        passBall(match, player, open.x, open.y, null);
        return;
      }
    }
    player.targetX = theirGoal;
    player.targetY = CENTRE_Y + (player.y - CENTRE_Y) * 0.25;
    return;
  }

  if (owner && owner.team === player.team) {
    // A team-mate has it: spread out and offer a lane.
    const spot = formationSpot(player.team, player.slot, ball.x);
    const spread = player.slot === 4 ? 90 : 40;
    player.targetX = spot.x + (player.slot % 2 === 0 ? spread : -spread) * 0.4;
    player.targetY = spot.y + (player.slot === 4 ? 0 : (player.slot % 2 === 0 ? -46 : 46));
    return;
  }

  if (owner && owner.team !== player.team) {
    // Defending: the two nearest press, the rest fall goal-side.
    const pressers = teamPlayers(match, player.team)
      .slice()
      .sort((a, b) => Math.hypot(a.x - owner.x, a.y - owner.y) - Math.hypot(b.x - owner.x, b.y - owner.y));
    const pressing = pressers[0] === player || pressers[1] === player;
    if (pressing) {
      player.targetX = owner.x;
      player.targetY = owner.y;
      if (player.thinkTimer <= 0) {
        player.thinkTimer = 0.3;
        tackle(match, player, null);
      }
    } else {
      const spot = formationSpot(player.team, player.slot, ball.x);
      const gx = ownGoalX(player.team);
      player.targetX = spot.x * 0.6 + gx * 0.4;
      player.targetY = spot.y * 0.6 + owner.y * 0.4;
    }
    return;
  }

  // Loose ball: the nearest of my team chases it, the rest hold shape.
  const nearest = nearestToBall(match, player.team);
  if (nearest === player) {
    player.targetX = ball.x;
    player.targetY = ball.y;
  } else {
    const spot = formationSpot(player.team, player.slot, ball.x);
    player.targetX = spot.x;
    player.targetY = spot.y;
  }
}

function updateBall(match, dt, audio) {
  const ball = match.ball;
  if (ball.owner) {
    const o = ball.owner;
    ball.x = o.x + o.faceX * BALL.dribbleDistance;
    ball.y = o.y + o.faceY * BALL.dribbleDistance;
    ball.z = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    return;
  }
  ball.vx *= BALL.friction;
  ball.vy *= BALL.friction;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.vz -= GRAVITY * dt;
  if (ball.z < 0) {
    ball.z = 0;
    if (Math.abs(ball.vz) > 90) {
      ball.vz = -ball.vz * 0.42;
      if (audio) audio.bounce();
    } else {
      ball.vz = 0;
    }
  }
  if (Math.hypot(ball.vx, ball.vy) < BALL.stopSpeed && ball.z === 0) {
    ball.vx = 0;
    ball.vy = 0;
  }

  // Top and bottom boards: the ball stays in play.
  if (ball.y < PITCH.top + BALL.radius) { ball.y = PITCH.top + BALL.radius; ball.vy = Math.abs(ball.vy) * 0.7; }
  if (ball.y > PITCH.bottom - BALL.radius) { ball.y = PITCH.bottom - BALL.radius; ball.vy = -Math.abs(ball.vy) * 0.7; }

  // Goals, posts and the boards behind them.
  const inMouth = Math.abs(ball.y - CENTRE_Y) < GOAL.mouth / 2;
  if (ball.x < PITCH.left - GOAL.depth) {
    if (inMouth && ball.z < GOAL.barHeight) {
      scoreGoal(match, 1, audio);
      return;
    }
    ball.x = PITCH.left - GOAL.depth;
    ball.vx = Math.abs(ball.vx) * 0.6;
  }
  if (ball.x > PITCH.right + GOAL.depth) {
    if (inMouth && ball.z < GOAL.barHeight) {
      scoreGoal(match, 0, audio);
      return;
    }
    ball.x = PITCH.right + GOAL.depth;
    ball.vx = -Math.abs(ball.vx) * 0.6;
  }
  // The ball is too high for the goal: off the crossbar, back into play.
  if (ball.z >= GOAL.barHeight && (ball.x < PITCH.left + 4 || ball.x > PITCH.right - 4) && inMouth) {
    ball.vx = -ball.vx * 0.5;
    ball.x = ball.x < (PITCH.left + PITCH.right) / 2 ? PITCH.left + 4 : PITCH.right - 4;
  }
  // Posts: a ball at the mouth's edge bounces off the upright.
  if ((ball.x < PITCH.left + 6 || ball.x > PITCH.right - 6)) {
    const edge = Math.abs(ball.y - CENTRE_Y) - GOAL.mouth / 2;
    if (edge > -BALL.radius && edge < BALL.radius) {
      ball.vx = -ball.vx * 0.55;
      ball.vy = (ball.y > CENTRE_Y ? 1 : -1) * Math.abs(ball.vy) * 0.5 + 60;
    }
  }
  if (ball.x < PITCH.left + BALL.radius && !inMouth) { ball.x = PITCH.left + BALL.radius; ball.vx = Math.abs(ball.vx) * 0.7; }
  if (ball.x > PITCH.right - BALL.radius && !inMouth) { ball.x = PITCH.right - BALL.radius; ball.vx = -Math.abs(ball.vx) * 0.7; }
}

function scoreGoal(match, scoringTeam, audio) {
  match.score[scoringTeam]++;
  match.goalTeam = scoringTeam;
  const scorer = match.ball.lastTouch === scoringTeam
    ? nearestToBall(match, scoringTeam)
    : teamPlayers(match, scoringTeam)[4];
  match.goalScorer = scorer ? scorer.name : TEAMS[scoringTeam].players[4];
  match.phase = 'goal';
  match.phaseTimer = GOAL_PAUSE_SECONDS;
  match.excitement = 1;
  match.ball.owner = null;
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.ball.vz = 0;
  match.ball.x = scoringTeam === 0 ? PITCH.right + GOAL.depth - 6 : PITCH.left - GOAL.depth + 6;
  if (audio) {
    audio.cheer();
    audio.whistle(1);
  }
}

function tryPickup(match, audio) {
  const ball = match.ball;
  if (ball.owner || ball.z > 26) return;
  if (Math.hypot(ball.vx, ball.vy) > 420) return; // too hot to trap
  for (const p of match.players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < PLAYER.radius + BALL.radius + 2) {
      ball.owner = p;
      ball.lastTouch = p.team;
      if (p.team === 0) match.controlled = p.slot;
      if (audio) audio.pass();
      return;
    }
  }
}

function updatePlayers(match, input, dt, audio) {
  const controlled = teamPlayers(match, 0)[match.controlled];
  for (const p of match.players) {
    p.tackleTimer = Math.max(0, p.tackleTimer - dt);
    const isControlled = p === controlled && match.phase === 'playing';
    if (isControlled) {
      const move = input.moveVector();
      const sprinting = input.sprinting() && p.stamina > 4 && (move.x !== 0 || move.y !== 0);
      const speed = sprinting ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
      p.stamina = Math.max(0, Math.min(100, p.stamina + (sprinting ? -PLAYER.sprintDrain : PLAYER.staminaRegen) * dt));
      p.vx += (move.x * speed - p.vx) * Math.min(1, dt * 14);
      p.vy += (move.y * speed - p.vy) * Math.min(1, dt * 14);
      if (move.x !== 0 || move.y !== 0) {
        playerFace(p, move.x, move.y);
      }
      // Space: shoot with the ball, tackle without it. X or click: pass.
      if (input.wasPressed('Space')) {
        if (match.ball.owner === p) {
          const aimY = input.mouse.inside
            ? Math.max(PITCH.top + GOAL.mouth / 2 + 12, Math.min(PITCH.bottom - GOAL.mouth / 2 - 12, input.mouse.y))
            : CENTRE_Y + (match.rng() - 0.5) * 60;
          shootBall(match, p, aimY, audio);
        } else {
          tackle(match, p, audio);
        }
      }
      if (input.wasPressed('X') || input.mouse.clicked) {
        if (match.ball.owner === p) {
          const aimX = input.mouse.clicked ? input.mouse.x : p.x + p.faceX * 300;
          const aimY = input.mouse.clicked ? input.mouse.y : p.y + p.faceY * 300;
          passBall(match, p, aimX, aimY, audio);
        }
      }
      if (input.wasPressed('Q')) {
        const near = nearestToBall(match, 0);
        if (near) match.controlled = near.slot;
      }
    } else {
      aiDecide(match, p, dt);
      const owner = match.ball.owner;
      let speed = p.role === 'keeper' ? PLAYER.walkSpeed * 0.92 : PLAYER.walkSpeed * 0.94;
      // The ball slows its carrier a touch, and a defender closing on the
      // carrier gets a burst: pressing has to be able to win the ball back,
      // or the carrier keeps it forever.
      if (owner === p) speed *= 0.92;
      else if (owner && owner.team !== p.team && Math.hypot(p.x - owner.x, p.y - owner.y) < 280) {
        speed = PLAYER.walkSpeed * 1.08;
      }
      steer(p, p.targetX, p.targetY, speed, dt);
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    clampToPitch(p);
  }
}

function playerFace(p, x, y) {
  const len = Math.hypot(x, y) || 1;
  p.faceX = x / len;
  p.faceY = y / len;
}

function endMatch(match, audio) {
  match.phase = 'fulltime';
  match.phaseTimer = 0;
  match.winner = match.score[0] === match.score[1] ? null : (match.score[0] > match.score[1] ? 0 : 1);
  match.excitement = match.winner === null ? 0.4 : 0.9;
  if (audio) {
    audio.whistle(3);
    if (match.winner !== null) audio.cheer();
  }
}

export function updateMatch(match, input, audio, dt) {
  // Fixed-step physics so a screenshot and a live game agree.
  match._acc = (match._acc || 0) + dt;
  let guard = 0;
  while (match._acc >= TICK && guard < 5) {
    match._acc -= TICK;
    guard++;
    tick(match, input, audio, TICK);
  }
  if (guard === 5) match._acc = 0;
  match.excitement = Math.max(0.25, match.excitement - dt * 0.12);
}

function tick(match, input, audio, dt) {
  if (match.phase === 'playing') {
    match.timeLeft -= dt;
    if (match.timeLeft <= 0) {
      match.timeLeft = 0;
      endMatch(match, audio);
      return;
    }
    updatePlayers(match, input, dt, audio);
    updateBall(match, dt, audio);
    tryPickup(match, audio);
    // If the home side lost the ball, control follows the nearest Fox.
    if (!match.ball.owner || match.ball.owner.team !== 0) {
      const near = nearestToBall(match, 0);
      if (near && match.ball.owner !== teamPlayers(match, 0)[match.controlled]) {
        match.controlled = near.slot;
      }
    }
  } else if (match.phase === 'goal') {
    match.phaseTimer -= dt;
    updateBall(match, dt, audio);
    if (match.phaseTimer <= 0) {
      match.phase = 'kickoff';
      match.phaseTimer = KICKOFF_PAUSE_SECONDS;
      resetKickoff(match, match.goalTeam === 0 ? 1 : 0);
    }
  } else if (match.phase === 'kickoff') {
    match.phaseTimer -= dt;
    if (match.phaseTimer <= 0) match.phase = 'playing';
  }
}

export function startMatch(match, audio) {
  match.phase = 'kickoff';
  match.phaseTimer = KICKOFF_PAUSE_SECONDS;
  match.timeLeft = MATCH_SECONDS;
  match.score = [0, 0];
  match.winner = null;
  match.goalScorer = null;
  resetKickoff(match, 0);
  if (audio) audio.whistle(1);
}

export function controlledPlayer(match) {
  return teamPlayers(match, 0)[match.controlled];
}
