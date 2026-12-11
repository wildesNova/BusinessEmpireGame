import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, tick, incomePerSecond, startLoop, MAX_TICK_SECONDS } from '../src/core/game.js';
import { CITIES } from '../src/data/cities.js';

function gameWith(...buildings) {
  const state = newGame(0);
  state.cities[0].buildings.push(...buildings);
  return state;
}

test('new game starts with one known city and money for a stand', () => {
  const state = newGame(0);
  assert.equal(state.cities.length, 1);
  assert.ok(CITIES[state.cities[0].id]);
  assert.equal(state.cityId, state.cities[0].id);
  assert.equal(state.money, 10);
});

test('income doubles per level and sums over all cities', () => {
  const state = gameWith({ type: 'lemonade', x: 0, y: 0, level: 1 }, { type: 'lemonade', x: 1, y: 0, level: 3 });
  state.cities.push({ id: 'hill', buildings: [{ type: 'newsstand', x: 0, y: 0, level: 1 }] });
  assert.ok(Math.abs(incomePerSecond(state) - (0.04 + 0.16 + 0.3)) < 1e-9);
});

test('tick earns income for elapsed time', () => {
  const state = gameWith({ type: 'newsstand', x: 0, y: 0, level: 1 });
  tick(state, 2000);
  assert.ok(Math.abs(state.money - 10.6) < 1e-9);
  assert.ok(Math.abs(state.lifetimeEarned - 0.6) < 1e-9);
  assert.equal(state.lastTick, 2000);
});

test('tick caps long gaps and ignores a clock going backwards', () => {
  const state = gameWith({ type: 'newsstand', x: 0, y: 0, level: 1 });
  tick(state, 3_600_000);
  assert.ok(Math.abs(state.lifetimeEarned - 0.3 * MAX_TICK_SECONDS) < 1e-9);
  tick(state, 0);
  assert.ok(Math.abs(state.lifetimeEarned - 0.3 * MAX_TICK_SECONDS) < 1e-9);
  assert.equal(state.lastTick, 0);
});

test('loop ticks until stopped', async () => {
  const state = newGame(Date.now());
  let calls = 0;
  const stop = startLoop(state, () => calls++, 5);
  await new Promise((r) => setTimeout(r, 40));
  stop();
  const seen = calls;
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(seen > 0);
  assert.equal(calls, seen);
});
