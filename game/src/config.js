// Pocket Cup — config.js
// One clear job: every number the game tunes by, the pitch geometry, the two
// original teams and the match rules. Nothing here draws or moves; the other
// modules read these constants so a tweak lands in one place.

export const VIEW = { width: 1280, height: 720 };

// The pitch sits inside the stands; the HUD bar lives above it.
export const PITCH = { left: 70, top: 112, right: 1210, bottom: 644 };
export const GOAL = { mouth: 150, depth: 28, barHeight: 30 };

export const MATCH_SECONDS = 120; // a full match lasts two minutes
export const GOAL_PAUSE_SECONDS = 2.4; // banner time after a goal
export const KICKOFF_PAUSE_SECONDS = 1.2;

export const BALL = {
  radius: 9,
  friction: 0.985, // per physics tick at 60 Hz
  stopSpeed: 6, // below this the ball is treated as still
  dribbleDistance: 22, // ball sits this far ahead of its carrier
  maxShotSpeed: 950,
  maxPassSpeed: 620,
};

export const PLAYER = {
  radius: 15,
  walkSpeed: 235,
  sprintSpeed: 330,
  sprintDrain: 34, // stamina per second while sprinting
  staminaRegen: 22, // stamina per second while not sprinting
  tackleRange: 34,
  tackleCooldown: 0.9,
  stealChance: 0.55, // per tackle attempt in range
  passLead: 0.35, // seconds of the receiver's motion led by a pass
};

// Formation spots, as fractions of the pitch, for the team attacking right.
// The away team mirrors them. Index 0 is the goalkeeper.
export const FORMATION = [
  { x: 0.055, y: 0.5, role: 'keeper' },
  { x: 0.26, y: 0.22, role: 'defender' },
  { x: 0.26, y: 0.78, role: 'defender' },
  { x: 0.5, y: 0.5, role: 'midfield' },
  { x: 0.72, y: 0.5, role: 'forward' },
];

export const TEAMS = [
  {
    key: 'foxes',
    name: 'FOXES',
    short: 'FOX',
    town: 'Emberwick',
    kit: '#e8452c',
    kitDark: '#a92c17',
    trim: '#ffd9a0',
    socks: '#7a1d0d',
    players: ['Rusty', 'Ember', 'Bramble', 'Scout', 'Ash'],
  },
  {
    key: 'herons',
    name: 'HERONS',
    short: 'HER',
    town: 'Reedmarsh',
    kit: '#2b7de9',
    kitDark: '#17509e',
    trim: '#bfe3ff',
    socks: '#0d2f5e',
    players: ['Wade', 'Reed', 'Marsh', 'Plume', 'Tide'],
  },
];

// Crowd colours for the stands: a noisy mix of scarves, coats and hats.
export const CROWD_COLOURS = [
  '#e8452c', '#2b7de9', '#f2c14e', '#f5f0e6', '#7bc96f', '#b565d8',
  '#f28c28', '#3ddbd9', '#ff6b9d', '#8a5a2b', '#d7d7d7', '#4caf50',
];
