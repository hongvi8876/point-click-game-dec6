// Pip and the Lighthouse Lamp — the entry point. It owns the canvas, the game
// loop and the wiring between input, world and render. With ?shot=start|play|
// clue|end it paints one staged frame instead, for the screenshots.
import { VIEW } from './config.js';
import { createWorld, resetWorld, stepWorld } from './world.js';
import { renderScene } from './render.js';
import { handleClick, handleKey, hotspotAt, hoverLabel, toStageCoords } from './input.js';
import { playClick, playEvent } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const cursorLabel = document.getElementById('cursor-label');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
}

if (shotName) {
  // Screenshot mode: paint one staged frame and stop.
  fitCanvas();
  const staged = stageShot(shotName);
  renderScene(ctx, staged, shotName === 'play' ? 'lamp' : null);
  statusLine.textContent = staged.dialogue.text;
  document.title = `Pip and the Lighthouse Lamp — ${shotName}`;
} else {
  const world = createWorld(7);
  window.__pipWorld = world;
  let hoverId = null;
  let lastTime = performance.now();

  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  canvas.addEventListener('mousemove', (event) => {
    const point = toStageCoords(canvas, event);
    const label = hoverLabel(world, point.x, point.y);
    hoverId = hotspotAt(point.x, point.y);
    if (label) {
      cursorLabel.textContent = label;
      cursorLabel.style.display = 'block';
      cursorLabel.style.left = `${event.clientX + 14}px`;
      cursorLabel.style.top = `${event.clientY + 12}px`;
      canvas.style.cursor = 'pointer';
    } else {
      cursorLabel.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    cursorLabel.style.display = 'none';
    hoverId = null;
  });

  canvas.addEventListener('click', (event) => {
    const point = toStageCoords(canvas, event);
    playClick();
    const result = handleClick(world, point.x, point.y);
    playEvent(result);
    statusLine.textContent = world.dialogue.text;
  });

  window.addEventListener('keydown', (event) => {
    handleKey(world, event.key, () => {
      resetWorld(world);
      statusLine.textContent = world.dialogue.text;
    });
  });

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    const event = stepWorld(world, dt);
    playEvent(event);
    renderScene(ctx, world, hoverId);
    statusLine.textContent = world.dialogue.text;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
