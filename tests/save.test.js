import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, build } from '../src/core/game.js';
import { load, save, SAVE_KEY, BROKEN_KEY } from '../src/storage/save.js';

function memory(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
}

test('no save gives a new game', () => {
  assert.deepEqual(load(memory(), 5), { state: newGame(5), broken: false });
});

test('a saved game comes back, without earnings for the time away', () => {
  const storage = memory();
  const state = newGame(0);
  build(state, 2, 3, 'lemonade');
  save(state, storage);
  assert.deepEqual(load(storage, 9000), { state: { ...state, lastTick: 9000 }, broken: false });
});

test('an unreadable or unknown save is copied aside', () => {
  const bad = [
    'not json',
    'null',
    JSON.stringify({ ...newGame(0), version: 99 }),
    JSON.stringify({ ...newGame(0), money: null }),
    JSON.stringify({ ...newGame(0), cities: [{ id: 'harbor', buildings: [{ type: 'toString', x: 0, y: 0, level: 1 }] }] }),
  ];
  for (const raw of bad) {
    const storage = memory({ [SAVE_KEY]: raw });
    assert.equal(load(storage, 0).broken, true, raw);
    assert.equal(storage.getItem(BROKEN_KEY), raw);
  }
});

test('if the copy fails, load throws and leaves the save alone', () => {
  const storage = { getItem: () => 'not json', setItem: () => { throw new Error('full'); } };
  assert.throws(() => load(storage, 0));
});
