// Camera math. cam.x/y is the screen position of the map's top-left corner.
export const TILE = 64;

export function screenToTile(cam, sx, sy) {
  const side = TILE * cam.scale;
  return { x: Math.floor((sx - cam.x) / side), y: Math.floor((sy - cam.y) / side) };
}

// Zoom by `factor` while the map point under (sx, sy) stays there.
export function zoomAt(cam, sx, sy, factor, min, max) {
  const scale = Math.min(Math.max(cam.scale * factor, min), max);
  const f = scale / cam.scale;
  cam.x = sx - (sx - cam.x) * f;
  cam.y = sy - (sy - cam.y) * f;
  cam.scale = scale;
}

// Keep the screen centre over the map, so it can't be dragged out of sight.
export function clamp(cam, width, height, size) {
  const span = size * TILE * cam.scale;
  cam.x = Math.min(Math.max(cam.x, width / 2 - span), width / 2);
  cam.y = Math.min(Math.max(cam.y, height / 2 - span), height / 2);
}

export function fit(width, height, size) {
  const scale = (Math.min(width, height) / (size * TILE)) * 0.95;
  const span = size * TILE * scale;
  return { x: (width - span) / 2, y: (height - span) / 2, scale };
}
