// Pocket Cup — input.js
// One clear job: keyboard and mouse state. The game reads this, never the DOM
// events directly, so a scripted screenshot can drive the same code path.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered: true only on the frame it went down
  const mouse = { x: 0, y: 0, clicked: false, inside: false };

  function keyName(event) {
    const k = event.key;
    if (k === ' ') return 'Space';
    return k.length === 1 ? k.toUpperCase() : k;
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(name)) {
      event.preventDefault();
    }
    if (!keys.has(name)) pressed.add(name);
    keys.add(name);
  });
  window.addEventListener('keyup', (event) => keys.delete(keyName(event)));
  window.addEventListener('blur', () => {
    keys.clear();
    pressed.clear();
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    mouse.clicked = true;
  });

  return {
    keys,
    pressed,
    mouse,
    // Movement vector from WASD or the arrow keys, normalised.
    moveVector() {
      let x = 0;
      let y = 0;
      if (keys.has('A') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('D') || keys.has('ArrowRight')) x += 1;
      if (keys.has('W') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('S') || keys.has('ArrowDown')) y += 1;
      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.hypot(x, y);
        x *= inv;
        y *= inv;
      }
      return { x, y };
    },
    sprinting() {
      return keys.has('Shift');
    },
    // True once, on the frame the key went down; the game clears it each tick.
    wasPressed(name) {
      return pressed.has(name);
    },
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}
