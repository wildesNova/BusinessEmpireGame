import { BUILDINGS } from '../data/buildings.js';
import { CITIES } from '../data/cities.js';

export const SAVE_VERSION = 1;
export const MAX_LEVEL = 5;
// Longest stretch one tick may cover: time away (app closed or in the background) earns up to 8 hours.
export const MAX_TICK_SECONDS = 8 * 3600;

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
// Returns { seconds, earned } for the stretch that was paid.
export function tick(state, now) {
  const seconds = Math.min(Math.max((now - state.lastTick) / 1000, 0), MAX_TICK_SECONDS);
  const earned = incomePerSecond(state) * seconds;
  state.money += earned;
  state.lifetimeEarned += earned;
  state.lastTick = now;
  return { seconds, earned };
}

export function startLoop(state, onTick, intervalMs = 250) {
  const id = setInterval(() => onTick(state, tick(state, Date.now())), intervalMs);
  return () => clearInterval(id);
}

export const currentCity = (state) => state.cities.find((c) => c.id === state.cityId);
export const buildingAt = (city, x, y) => city.buildings.find((b) => b.x === x && b.y === y);
export const isUnlocked = (state, type) => state.lifetimeEarned >= BUILDINGS[type].unlockAt;
export const buildCost = (city, type) =>
  BUILDINGS[type].cost * 1.15 ** city.buildings.filter((b) => b.type === type).length;
export const upgradeCost = (b) => BUILDINGS[b.type].cost * 3 ** b.level;
export const demolishRefund = (b) => BUILDINGS[b.type].cost / 2;

// The actions below act on the current city and return false if not allowed.
export function build(state, x, y, type) {
  const city = currentCity(state);
  const { size } = CITIES[city.id];
  const inside = x >= 0 && y >= 0 && x < size && y < size;
  const cost = buildCost(city, type);
  if (!inside || buildingAt(city, x, y) || !isUnlocked(state, type) || state.money < cost) return false;
  state.money -= cost;
  city.buildings.push({ type, x, y, level: 1 });
  return true;
}

export function upgrade(state, x, y) {
  const b = buildingAt(currentCity(state), x, y);
  if (!b || b.level >= MAX_LEVEL || state.money < upgradeCost(b)) return false;
  state.money -= upgradeCost(b);
  b.level += 1;
  return true;
}

// Refused for the last building if the player could then never afford a new one.
export function canDemolish(state, b) {
  const count = state.cities.reduce((n, c) => n + c.buildings.length, 0);
  return count > 1 || state.money + demolishRefund(b) >= BUILDINGS.lemonade.cost;
}

export function demolish(state, x, y) {
  const city = currentCity(state);
  const b = buildingAt(city, x, y);
  if (!b || !canDemolish(state, b)) return false;
  state.money += demolishRefund(b);
  city.buildings.splice(city.buildings.indexOf(b), 1);
  return true;
}
