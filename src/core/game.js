import { BUILDINGS } from '../data/buildings.js';

export const SAVE_VERSION = 1;
// Longest stretch one tick may cover. Until offline earnings (Phase 3), time away earns nothing.
export const MAX_TICK_SECONDS = 5;

// cities[].buildings[] = { type, x, y, level }
export function newGame(now) {
  return {
    version: SAVE_VERSION,
    money: 10,
    lifetimeEarned: 0,
    lastTick: now,
    cityId: 'harbor',
    cities: [{ id: 'harbor', buildings: [] }],
  };
}

export const buildingIncome = (type, level) => BUILDINGS[type].income * 2 ** (level - 1);

export function incomePerSecond(state) {
  let total = 0;
  for (const city of state.cities) {
    for (const b of city.buildings) total += buildingIncome(b.type, b.level);
  }
  return total;
}

// Advance the game to wall-clock time `now` (ms). A clock that went backwards earns nothing.
export function tick(state, now) {
  const seconds = Math.min(Math.max((now - state.lastTick) / 1000, 0), MAX_TICK_SECONDS);
  const earned = incomePerSecond(state) * seconds;
  state.money += earned;
  state.lifetimeEarned += earned;
  state.lastTick = now;
}

export function startLoop(state, onTick, intervalMs = 250) {
  const id = setInterval(() => {
    tick(state, Date.now());
    onTick(state);
  }, intervalMs);
  return () => clearInterval(id);
}
