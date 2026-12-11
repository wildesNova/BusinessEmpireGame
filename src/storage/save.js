import { newGame, SAVE_VERSION, MAX_LEVEL } from '../core/game.js';
import { BUILDINGS } from '../data/buildings.js';
import { CITIES } from '../data/cities.js';

// Prefixed: all GitHub Pages sites of one account share an origin.
export const SAVE_KEY = 'business-game-save';
export const BROKEN_KEY = 'business-game-save-broken';

function isValid(s) {
  return s?.version === SAVE_VERSION
    && [s.money, s.lifetimeEarned, s.lastTick].every(Number.isFinite)
    && Array.isArray(s.cities)
    && s.cities.some((c) => c.id === s.cityId)
    && s.cities.every((c) => Object.hasOwn(CITIES, c.id) && Array.isArray(c.buildings)
      && c.buildings.every((b) => Object.hasOwn(BUILDINGS, b.type)
        && Number.isInteger(b.x) && Number.isInteger(b.y)
        && Number.isInteger(b.level) && b.level >= 1 && b.level <= MAX_LEVEL));
}

export function save(state, storage) {
  storage.setItem(SAVE_KEY, JSON.stringify(state));
}

// Returns { state, broken }. An unreadable save is copied aside before a new game can overwrite it;
// if even that fails, this throws and the old save stays untouched.
export function load(storage, now) {
  const raw = storage.getItem(SAVE_KEY);
  if (raw === null) return { state: newGame(now), broken: false };
  try {
    const state = JSON.parse(raw);
    // Time away earns nothing until Phase 3.
    if (isValid(state)) return { state: { ...state, lastTick: now }, broken: false };
  } catch { /* not JSON: handled below */ }
  storage.setItem(BROKEN_KEY, raw);
  return { state: newGame(now), broken: true };
}
