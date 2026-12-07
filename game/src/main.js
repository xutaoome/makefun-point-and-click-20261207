// Boot and the one loop: clicks go through the world, the renderer paints what is there.
// ?shot=cover|pot|radio|end stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { createState } from './state.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { handleClick } from './world.js';
import { SHOT_TIME, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`cannot load ${src}`));
    img.src = src;
  });
}

function announce(message) {
  status.textContent = message;
}

Promise.all([
  loadImage('./assets/scene-sleep.jpg'),
  loadImage('./assets/scene-awake.jpg'),
]).then(([sleep, awake]) => {
  const state = createState();
  const renderer = createRenderer(canvas, { sleep, awake });
  const sound = createSound();

  if (shot) {
    const scene = stageShot(shot, state);
    let painted = 0;
    const paint = () => {
      renderer.draw(state, scene.screen, SHOT_TIME);
      painted += 1;
      if (painted < 2) requestAnimationFrame(paint);
      else window.__shotReady = true;
    };
    requestAnimationFrame(paint);
    return;
  }

  const input = createInput(canvas, (x, y) => {
    const played = handleClick(state, x, y);
    if (played) sound.play(played);
    if (state.line) announce(`${state.line.who}：${state.line.text}`);
  });

  announce('午夜面馆。点击开始。');
  const frame = () => {
    requestAnimationFrame(frame);
    state.ticks += 1;
    state.hover = input.hover;
    renderer.draw(state, state.screen, state.ticks / 60);
  };
  requestAnimationFrame(frame);
}).catch((err) => {
  status.textContent = `加载失败：${err.message}`;
});
