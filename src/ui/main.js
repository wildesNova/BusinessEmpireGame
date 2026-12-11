import {
  startLoop, incomePerSecond, buildingIncome, currentCity, buildingAt, isUnlocked,
  buildCost, upgradeCost, demolishRefund, canDemolish, build, upgrade, demolish, MAX_LEVEL,
} from '../core/game.js';
import { BUILDINGS } from '../data/buildings.js';
import { CITIES } from '../data/cities.js';
import { load, save } from '../storage/save.js';
import { createMap } from '../render/map.js';

const $ = (id) => document.getElementById(id);

const formatter = (roundingMode) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2, roundingMode });
// Money rounds down and prices round up, so a shown amount never promises more than you have.
const down = formatter('floor');
const up = formatter('ceil');
const round = formatter('halfExpand');

function notice(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
}

let loaded;
try {
  loaded = load(localStorage, Date.now());
} catch (error) {
  notice('Your saved game could not be loaded. Nothing was changed.');
  throw error;
}
const { state, broken } = loaded;
if (broken) notice('Your save was unreadable, so a new game started. A copy of the old save was kept.');

function persist() {
  try {
    save(state, localStorage);
  } catch {
    notice('Saving failed. Check the free space on your phone.');
  }
}

let selected = null;
let updaters = []; // refresh the open panel in place; rebuilding it on every tick would swallow taps

const map = createMap($('map'), () => {
  const city = currentCity(state);
  return { size: CITIES[city.id].size, buildings: city.buildings, selected };
}, (tile) => {
  selected = tile;
  showPanel();
});

function refresh() {
  $('money').textContent = `💰 ${down.format(state.money)}`;
  $('income').textContent = `+${round.format(incomePerSecond(state))}/s`;
  updaters.forEach((update) => update());
}

function act(action) {
  if (!action()) return;
  persist();
  showPanel();
}

function element(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

// view() returns [label, detail, enabled].
function button(view, onClick) {
  const el = element('button', '');
  const label = element('span', '');
  const detail = element('span', '');
  el.append(label, detail);
  el.addEventListener('click', onClick);
  updaters.push(() => {
    const [name, info, enabled] = view();
    label.textContent = name;
    detail.textContent = info;
    el.disabled = !enabled;
  });
  $('panel').append(el);
}

function showPanel() {
  const panel = $('panel');
  panel.replaceChildren();
  panel.scrollTop = 0;
  updaters = [];
  const city = currentCity(state);
  if (!selected) {
    panel.append(element('h2', CITIES[city.id].name), element('p', 'Tap a tile to build.'));
  } else {
    const { x, y } = selected;
    const b = buildingAt(city, x, y);
    if (b) {
      const { name, emoji } = BUILDINGS[b.type];
      panel.append(element('h2', `${emoji} ${name}, level ${b.level} (+${round.format(buildingIncome(b.type, b.level))}/s)`));
      button(() => (b.level >= MAX_LEVEL
        ? ['Fully upgraded', '', false]
        : [`Upgrade (+${round.format(buildingIncome(b.type, b.level))}/s)`,
          up.format(upgradeCost(b)), state.money >= upgradeCost(b)]),
      () => act(() => upgrade(state, x, y)));
      button(() => ['Demolish', `+${down.format(demolishRefund(b))}`, canDemolish(state, b)],
        () => act(() => confirm(`Demolish this ${name}?`) && demolish(state, x, y)));
    } else {
      panel.append(element('h2', 'Build'));
      for (const [type, { name, emoji, income, unlockAt }] of Object.entries(BUILDINGS)) {
        button(() => (isUnlocked(state, type)
          ? [`${emoji} ${name} (+${round.format(income)}/s)`, up.format(buildCost(city, type)), state.money >= buildCost(city, type)]
          : [`🔒 ${name}`, `earn ${up.format(unlockAt)} total`, false]),
        () => act(() => build(state, x, y, type)));
      }
    }
  }
  refresh();
  map.draw();
}

showPanel();
startLoop(state, refresh);
setInterval(persist, 10_000);
// Android may kill a hidden app without further notice.
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
addEventListener('pagehide', persist);
