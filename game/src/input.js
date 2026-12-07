// Mouse, touch and keyboard input, mapped into the 1280x480 field.
// Clicks are reported as field coordinates; hover is tracked for hotspot labels.
import { FIELD } from './config.js';
import { hotspotAt } from './world.js';

export function createInput(canvas, onClick) {
  let hover = null;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  canvas.addEventListener('click', (event) => {
    const p = toField(event);
    onClick(p.x, p.y);
  });
  canvas.addEventListener('mousemove', (event) => {
    const p = toField(event);
    hover = hotspotAt(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    hover = null;
  });
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    const p = toField(touch);
    onClick(p.x, p.y);
  }, { passive: false });

  // Keyboard: Enter/Space starts and restarts.
  function onKey(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(FIELD.width / 2, FIELD.height / 2);
    }
  }
  window.addEventListener('keydown', onKey);

  return { get hover() { return hover; } };
}
