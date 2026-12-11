import { TILE, screenToTile, zoomAt, clamp, fit } from './camera.js';
import { BUILDINGS } from '../data/buildings.js';

// getView() returns { size, buildings, selected }. onTap gets tile coordinates, or null off the map.
export function createMap(canvas, getView, onTap) {
  const ctx = canvas.getContext('2d');
  const pointers = new Map();
  let cam, minScale, start, isTap;

  function draw() {
    if (!cam) return;
    const { size, buildings, selected } = getView();
    const dpr = devicePixelRatio;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.translate(cam.x, cam.y);
    ctx.scale(cam.scale, cam.scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#4f8a4b' : '#579553';
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
    }
    for (const b of buildings) {
      ctx.fillStyle = '#e8e0cc';
      ctx.fillRect(b.x * TILE + 4, b.y * TILE + 4, TILE - 8, TILE - 8);
      ctx.fillStyle = '#000';
      ctx.font = `${TILE * 0.55}px system-ui`;
      ctx.fillText(BUILDINGS[b.type].emoji, (b.x + 0.5) * TILE, (b.y + 0.46) * TILE);
      ctx.font = `bold ${TILE * 0.18}px system-ui`;
      ctx.fillText(`Lv ${b.level}`, (b.x + 0.5) * TILE, (b.y + 0.83) * TILE);
    }
    if (selected) {
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = 4;
      ctx.strokeRect(selected.x * TILE + 2, selected.y * TILE + 2, TILE - 4, TILE - 4);
    }
  }

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    canvas.width = w * devicePixelRatio;
    canvas.height = h * devicePixelRatio;
    const fitted = fit(w, h, getView().size);
    minScale = fitted.scale * 0.8;
    cam ??= fitted;
    clamp(cam, w, h, getView().size);
    draw();
  }).observe(canvas);

  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  // Midpoint and spread of the first two fingers (spread is 0 for one finger).
  const gesture = () => {
    const [a, b = a] = pointers.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) };
  };

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, point(e));
    isTap = pointers.size === 1;
    if (isTap) start = point(e);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!cam || !pointers.has(e.pointerId)) return;
    const before = gesture();
    const p = point(e);
    pointers.set(e.pointerId, p);
    const after = gesture();
    if (Math.hypot(p.x - start.x, p.y - start.y) > 10) isTap = false;
    cam.x += after.x - before.x;
    cam.y += after.y - before.y;
    if (before.spread && after.spread) zoomAt(cam, after.x, after.y, after.spread / before.spread, minScale, 3);
    clamp(cam, canvas.clientWidth, canvas.clientHeight, getView().size);
    draw();
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!pointers.delete(e.pointerId) || !isTap || !cam) return;
    const p = point(e);
    const tile = screenToTile(cam, p.x, p.y);
    const { size } = getView();
    onTap(tile.x >= 0 && tile.y >= 0 && tile.x < size && tile.y < size ? tile : null);
  });
  canvas.addEventListener('pointercancel', (e) => pointers.delete(e.pointerId));

  return { draw };
}
