// Drawing only: the painted scene, the hotspot rings, the steam and music, the dialogue
// box, the inventory strip and the title / ending panels. Everything is drawn from the
// state and a time in seconds, so a screenshot can paint the exact same frame twice.
import { ENDING, FIELD, FONT, HOTSPOTS, ITEMS, LINES, PALETTE, TITLE } from './config.js';
import { SCREEN_END, SCREEN_TITLE, allDone, progress } from './state.js';
import { inventorySlots } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas, images) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align = 'left', weight = '') {
    const key = `${weight}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight} ${size}px ${FONT}`.trim());
    ctx.font = fonts.get(key);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function ellipse(cx, cy, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  }

  function drawSteam(time) {
    // Three wisps above the pot, rising and curling. Deterministic in `time`.
    ctx.save();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const phase = time * 0.9 + i * 2.1;
      const x0 = 150 + i * 36;
      const sway = Math.sin(phase) * 10;
      const alpha = 0.16 + 0.12 * Math.sin(phase * 0.7 + 1);
      ctx.strokeStyle = `rgba(245, 240, 225, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(x0, 268);
      ctx.bezierCurveTo(x0 - 14 + sway, 230, x0 + 16 - sway, 200, x0 + sway * 0.5, 168);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawNotes(time) {
    // Two music notes drifting up from the radio once it plays.
    const notes = ['♪', '♫'];
    ctx.save();
    ctx.font = `28px ${FONT}`;
    ctx.textAlign = 'center';
    for (let i = 0; i < 2; i += 1) {
      const cycle = (time * 0.35 + i * 0.5) % 1;
      const x = 1150 + i * 34 + Math.sin(cycle * 6) * 6;
      const y = 196 - cycle * 56;
      ctx.fillStyle = `rgba(242, 201, 76, ${(1 - cycle).toFixed(3)})`;
      ctx.fillText(notes[i], x, y);
    }
    ctx.restore();
  }

  function drawRings(state, time) {
    // A soft pulsing ring says "you can click here" in a still frame, too.
    const show = [
      { id: 'pot', done: state.pot },
      { id: 'radio', done: state.radio },
      { id: 'cat', done: state.cat },
    ];
    if (allDone(state) && !state.served) show.push({ id: 'chef', done: false });
    for (let i = 0; i < show.length; i += 1) {
      const h = HOTSPOTS[show[i].id];
      const alpha = 0.55 + 0.25 * Math.sin(time * 2 + i * 1.7);
      ctx.save();
      // A soft outer glow first, then the dashed ring itself.
      ctx.strokeStyle = `rgba(242, 201, 76, 0.14)`;
      ctx.lineWidth = 9;
      ellipse(h.cx, h.cy, h.rx, h.ry);
      ctx.stroke();
      ctx.strokeStyle = `rgba(242, 201, 76, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]);
      ellipse(h.cx, h.cy, h.rx, h.ry);
      ctx.stroke();
      ctx.setLineDash([]);
      // A sparkle at the ring's top.
      const sx = h.cx + Math.sin(time * 1.3 + i) * 6;
      const sy = h.cy - h.ry + 2;
      ctx.fillStyle = PALETTE.goldSoft;
      ctx.font = `20px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('✦', sx, sy);
      if (show[i].done) {
        ctx.fillStyle = PALETTE.gold;
        ctx.font = `bold 22px ${FONT}`;
        ctx.fillText('✓', h.cx + h.rx - 8, h.cy - h.ry + 6);
      }
      ctx.restore();
    }
  }

  function drawHoverLabel(state) {
    if (!state.hover) return;
    const h = HOTSPOTS[state.hover];
    const label = h.label;
    ctx.save();
    ctx.font = `18px ${FONT}`;
    const w = ctx.measureText(label).width + 24;
    const x = Math.min(Math.max(h.cx - w / 2, 8), FIELD.width - w - 8);
    const y = h.cy - h.ry - 38;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, w, 30, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(label, x + w / 2, y + 21, 18, PALETTE.text, 'center');
    ctx.restore();
  }

  function drawTopChip(state) {
    ctx.save();
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 12, 10, 268, 32, 8);
    ctx.fill();
    text('午夜面馆 · 2:00 AM', 26, 32, 18, PALETTE.text);
    // Progress dots: one per step; undone dots are outlined so they stay visible.
    for (let i = 0; i < 3; i += 1) {
      const cx = 218 + i * 20;
      ctx.beginPath();
      ctx.arc(cx, 26, 6, 0, Math.PI * 2);
      if (i < progress(state)) {
        ctx.fillStyle = PALETTE.gold;
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(245, 234, 210, 0.18)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 234, 210, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawChopsticks(x, y, s) {
    ctx.save();
    ctx.strokeStyle = '#c98f4e';
    ctx.lineWidth = 4 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 8 * s, y + 44 * s);
    ctx.lineTo(x + 52 * s, y + 14 * s);
    ctx.moveTo(x + 14 * s, y + 50 * s);
    ctx.lineTo(x + 58 * s, y + 20 * s);
    ctx.stroke();
    ctx.restore();
  }

  function drawTicket(x, y, s) {
    ctx.save();
    ctx.fillStyle = '#f3e6c8';
    roundRect(ctx, x + 6 * s, y + 14 * s, 56 * s, 32 * s, 4 * s);
    ctx.fill();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 1.5 * s;
    ctx.setLineDash([4 * s, 3 * s]);
    ctx.beginPath();
    ctx.moveTo(x + 12 * s, y + 24 * s);
    ctx.lineTo(x + 56 * s, y + 24 * s);
    ctx.moveTo(x + 12 * s, y + 32 * s);
    ctx.lineTo(x + 48 * s, y + 32 * s);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#5a4632';
    ctx.font = `bold ${13 * s}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('2:15', x + 34 * s, y + 42 * s);
    ctx.restore();
  }

  function drawInventory(state) {
    const slots = inventorySlots();
    for (let i = 0; i < ITEMS.length; i += 1) {
      const item = ITEMS[i];
      const slot = slots[i];
      const selected = state.selected === item.id;
      ctx.save();
      ctx.fillStyle = selected ? 'rgba(242, 201, 76, 0.28)' : 'rgba(20, 16, 28, 0.6)';
      roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(232, 169, 78, 0.55)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.stroke();
      if (item.id === 'chopsticks') drawChopsticks(slot.x + 22, slot.y + 6, 1);
      else drawTicket(slot.x + 22, slot.y + 8, 1);
      text(item.name, slot.x + slot.w / 2, slot.y + slot.h - 8, 15, selected ? PALETTE.gold : PALETTE.muted, 'center');
      ctx.restore();
    }
    // A small dark pill behind the label, so it reads over the busy wood.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 1002, 376, 56, 22, 6);
    ctx.fill();
    text('行囊', 1030, 392, 15, PALETTE.text, 'center');
  }

  function drawDialogue(state) {
    ctx.save();
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 12, 392, 980, 80, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const line = state.line || LINES.start;
    text(line.who, 32, 424, 19, PALETTE.gold, 'left', 'bold');
    text(line.text, 32, 454, 25, PALETTE.text);
    ctx.restore();
  }

  function drawBowl() {
    // The served bowl on the counter, in front of the chef.
    ctx.save();
    ctx.translate(580, 372);
    ctx.fillStyle = '#8e2f26';
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 16, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath();
    ctx.ellipse(0, -2, 44, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d8a24a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-14 + i * 14, -3, 7, Math.PI, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = '#c98f4e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(18, -22);
    ctx.lineTo(52, -34);
    ctx.moveTo(24, -16);
    ctx.lineTo(58, -28);
    ctx.stroke();
    ctx.restore();
  }

  function drawPanel(title, lines, prompt) {
    const w = 620;
    const h = 150 + lines.length * 36;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2 - 20;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 16, 0.88)';
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(title, FIELD.width / 2, y + 74, 54, PALETTE.text, 'center', 'bold');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 122 + i * 36, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + h - 26, 22, PALETTE.gold, 'center');
    ctx.restore();
  }

  /** Paint one frame. `time` is seconds; shot mode passes a fixed time for determinism. */
  function draw(state, screen, time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    const img = state.cat ? images.awake : images.sleep;
    ctx.drawImage(img, 0, 0, FIELD.width, FIELD.height);

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = PALETTE.dim;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel(TITLE.main, [TITLE.sub, TITLE.hint], TITLE.prompt);
      return;
    }

    drawSteam(time);
    if (state.radio) drawNotes(time);
    drawRings(state, time);
    drawHoverLabel(state);
    drawTopChip(state);
    if (state.served) drawBowl();
    drawDialogue(state);
    drawInventory(state);

    if (screen === SCREEN_END) {
      ctx.fillStyle = 'rgba(6, 6, 14, 0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel(ENDING.main, [ENDING.sub], ENDING.prompt);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
