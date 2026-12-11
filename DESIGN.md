# Business Game: Design

## Core loop

1. Buildings on your city's tiles earn money every second.
2. Spend money to **build** on an empty tile or **upgrade** a building.
3. Lifetime earnings raise your **company level**, which unlocks the next building type.
4. The city has limited space. Once it is full, you grow by upgrading, or by demolishing a small building to make room for a bigger one.
5. At company level 11 you can found a second city: a fresh grid next to your first one.

Play style: a few short visits a day. Every unlock should take about twice as long as the one before.

## Buildings

All buildings take one tile. Income is per second at level 1.

| # | Building | Emoji | Cost | Income/s | Payback | Unlocks at lifetime earnings |
|---|---|---|---:|---:|---:|---:|
| 1 | Lemonade Stand | 🍋 | 10 | 0.04 | 4 min | start |
| 2 | Newsstand | 📰 | 150 | 0.3 | 8 min | 1.5K |
| 3 | Food Truck | 🚚 | 2.5K | 2.5 | 17 min | 25K |
| 4 | Café | ☕ | 40K | 20 | 33 min | 400K |
| 5 | Bakery | 🥐 | 600K | 150 | 67 min | 6M |
| 6 | Boutique | 👗 | 10M | 1.2K | 2.3 h | 100M |
| 7 | Restaurant | 🍽️ | 150M | 9K | 4.6 h | 1.5B |
| 8 | Office | 🏢 | 2.5B | 75K | 9.3 h | 25B |
| 9 | Factory | 🏭 | 40B | 600K | 18.5 h | 400B |
| 10 | Skyscraper | 🏙️ | 600B | 4.5M | 37 h | 6T |

Rules of thumb behind the table: each tier costs about 15× the last and pays back half as fast. A building unlocks once lifetime earnings reach 10× its cost.

The numbers live in `src/data/buildings.js`. Change them there, not here.

## Formulas

- **Build cost:** `cost × 1.15^n`, where `n` is how many of that type the city already has.
- **Income:** `income × 2^(level − 1)`. Levels 1 to 5, so a level 5 building earns 16×.
- **Upgrade cost** from level `L` to `L + 1`: `cost × 3^L`. Upgrades pay back slower than new buildings but use no space.
- **Demolish:** refunds 50% of the base cost. This is always less than what was paid, so build and demolish can't be used to farm money.
- **Company level:** 1 + the number of unlock thresholds passed (buildings 2 to 10, then the second city). Level 10 unlocks the Skyscraper, level 11 the second city.
- **Starting money:** 10, enough for one Lemonade Stand.

## Cities

| City | Grid | Unlocks at lifetime earnings | Founding cost |
|---|---|---:|---:|
| Harbor Town | 10 × 10 | start | free |
| Hill Valley | 12 × 12 | 10T | 2T |

- The game state holds a list of cities from the start. You begin with one.
- Money is shared across the company; each city has its own grid and its own cost scaling (`n` counts per city).
- Phase 6 decides what makes cities differ beyond size (price modifiers, demand). Until then a new city is just more space.

## Time and offline play

- The game advances on real clock time, not frame count, so a slow phone earns the same.
- One tick covers at most 5 seconds. Until Phase 3, closing the app pauses earnings.
- Phase 3 adds offline earnings for the time away, capped at 8 hours, so checking in a few times a day pays off.

## Expected pacing

From `node` simulation of a greedy player who earns all the time (no offline cap):

| Milestone | Earning time |
|---|---|
| Newsstand | 40 min |
| Café | 3 h |
| Boutique | 12 h |
| Restaurant | 1 day |
| Office | 2 days |
| Factory | 4 days |
| Skyscraper | 8.5 days |
| Second city (10T) | 9.5 days |

Real players don't earn around the clock or buy perfectly, so the second city should take about two weeks. Phase 3 replaces this with a proper balancing script.
