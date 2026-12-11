import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE, screenToTile, zoomAt, clamp, fit } from '../src/render/camera.js';

test('zoom keeps the tile under the fingers and respects limits', () => {
  const cam = { x: 10, y: 20, scale: 1 };
  const before = screenToTile(cam, 200, 300);
  zoomAt(cam, 200, 300, 2, 0.5, 3);
  assert.deepEqual(screenToTile(cam, 200, 300), before);
  zoomAt(cam, 0, 0, 100, 0.5, 3);
  assert.equal(cam.scale, 3);
});

test('fit shows the whole map and clamp stops it leaving the screen', () => {
  const cam = fit(400, 600, 10);
  assert.ok(cam.x >= 0 && cam.x + 10 * TILE * cam.scale <= 400);
  cam.x = 9999;
  cam.y = -9999;
  clamp(cam, 400, 600, 10);
  assert.equal(cam.x, 200);
  assert.equal(cam.y + 10 * TILE * cam.scale, 300);
});
