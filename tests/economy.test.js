import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, build, upgrade, demolish, buildCost, currentCity, MAX_LEVEL } from '../src/core/game.js';

test('build pays the scaled cost and needs money, a free tile on the map, and the unlock', () => {
  const state = newGame(0);
  assert.equal(build(state, 0, 0, 'lemonade'), true);
  assert.equal(state.money, 0);
  assert.equal(build(state, 1, 0, 'lemonade'), false); // no money
  state.money = 1000;
  assert.equal(build(state, 0, 0, 'lemonade'), false); // occupied
  assert.equal(build(state, 10, 0, 'lemonade'), false); // off the map
  assert.equal(build(state, 1, 0, 'newsstand'), false); // locked
  assert.ok(Math.abs(buildCost(currentCity(state), 'lemonade') - 11.5) < 1e-9);
  state.lifetimeEarned = 1500;
  assert.equal(build(state, 1, 0, 'newsstand'), true);
  assert.equal(state.money, 850);
});

test('upgrade costs cost × 3^level and stops at the maximum', () => {
  const state = newGame(0);
  build(state, 0, 0, 'lemonade');
  assert.equal(upgrade(state, 0, 0), false); // no money
  state.money = 30;
  assert.equal(upgrade(state, 0, 0), true);
  assert.equal(state.money, 0);
  state.money = 1e6;
  while (upgrade(state, 0, 0));
  assert.equal(currentCity(state).buildings[0].level, MAX_LEVEL);
  assert.equal(upgrade(state, 5, 5), false);
});

test('demolish refunds half the base cost but never strands the player', () => {
  const state = newGame(0);
  build(state, 0, 0, 'lemonade');
  assert.equal(demolish(state, 0, 0), false); // would leave 5 money and no income
  state.money = 5;
  assert.equal(demolish(state, 0, 0), true);
  assert.equal(state.money, 10);
  assert.equal(currentCity(state).buildings.length, 0);
  assert.equal(demolish(state, 0, 0), false);
});
