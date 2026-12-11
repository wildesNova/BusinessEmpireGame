# Business Game: Build Plan

A phone game (PWA) where you grow a business empire, city-builder tycoon style, and later expand to other cities. Saves can be backed up to GitHub.

## How to work through this plan

1. Open Claude Code in this folder.
2. Pick the model for the next task (`/model`), as tagged below.
3. Say: **"Do the next unchecked task in PLAN.md."**
4. Try the result, then tick the box.
5. Run `/clear` before the next task. This saves the most tokens.

## Which model when

| Tag | Model | Use it for |
|---|---|---|
| **[Haiku]** | Haiku 5.5 | Tiny edits: texts, prices, colours, adding a building to the data list |
| **[Sonnet]** | Sonnet 5.5 | Default. Most features, UI, tests, normal bugs |
| **[Opus]** | Opus 5.5 | Architecture, economy design and balancing, save format, GitHub sync, end-of-phase review |
| (rescue) | Fable 5.2 | Only if Opus failed twice on the same problem. Most expensive |

Rules of thumb:
- If Sonnet fails twice on a bug, switch to Opus.
- Use `/effort` to turn thinking up for hard problems and down for simple ones.
- For big [Opus] tasks, use plan mode first (Shift+Tab) and read the plan before approving.

## Technical decisions

| Topic | Choice | Why |
|---|---|---|
| Code | Plain HTML, CSS, JavaScript (ES modules) | No build step, no dependencies |
| Graphics | Canvas 2D, top-down tile grid; HTML for menus | Simple and fast on phones |
| Art | Coloured shapes and emoji first | Gameplay before graphics |
| Local save | `localStorage`, versioned JSON | A save is small |
| Backup | JSON file export, then a private GitHub repo | See Phase 5 |
| Hosting | GitHub Pages | Free, HTTPS (required for a PWA) |
| Tests | `node --test` for game logic only | Built into Node |

Structure:

```
index.html  styles.css  manifest.json  sw.js
src/core/     game logic and economy, no DOM (testable)
src/data/     buildings, cities, upgrades as plain data
src/render/   canvas map, camera, touch
src/ui/       menus and HUD
src/storage/  save, load, migrations, GitHub sync
tests/
icons/
```

## Decide before Phase 1

Defaults apply unless you change them.

- [x] Phone: iPhone or Android? (default: support both, test on yours) ANDROID!
- [x] Game language (default: English) ENGLISH
- [x] Theme (default: start with one lemonade stand, grow into shops, offices, factories) DEFAULT

## Phase 0: Setup

- [x] Install Node LTS from nodejs.org (only for running tests)
- [x] Create a GitHub account if needed, and a **public** repo for the game
- [x] [Sonnet] `git init`, `.gitignore`, first commit, connect the repo, turn on GitHub Pages

**Done when:** a placeholder page opens on your phone from the GitHub Pages address.

## Phase 1: Installable app shell

- [x] [Sonnet] Mobile layout: full screen, portrait, safe areas, no accidental zoom
- [x] [Sonnet] `manifest.json`, icons, service worker for offline play
- [x] [Sonnet] An update path, so a new version replaces the cached one

**Done when:** the app is on your home screen, opens in flight mode, and picks up a new deploy.

## Phase 2: Core game

- [ ] [Opus] Design document `DESIGN.md`: core loop, first 10 buildings, costs, income, progression to a second city
- [ ] [Opus] Game state and tick loop in `src/core/`. State holds a **list of cities** from the start
- [ ] [Sonnet] Tile map with pan, pinch zoom and tap to select
- [ ] [Sonnet] Build, upgrade, demolish
- [ ] [Sonnet] HUD: money, income per second, build menu
- [ ] [Sonnet] Save and load with a version number, autosave, save when the app is hidden
- [ ] [Sonnet] Tests for economy and save/load
- [ ] [Opus] Review Phase 2

**Done when:** you can build, earn, close the app, reopen and continue. Play it for a few days.

## Phase 3: Slow growth

- [ ] [Opus] Offline earnings from the time away, with a cap
- [ ] [Sonnet] Building upgrades and unlocks by company level
- [ ] [Sonnet] Goals or milestones that give a next target
- [ ] [Opus] Balancing: a script that simulates days of play and shows when each unlock happens

**Done when:** there is always something to work toward for about two weeks.

## Phase 4: Save safety on the device

Do this before you care about your save.

- [ ] [Sonnet] Export and import the save as a file
- [ ] [Sonnet] Ask the browser for persistent storage (`navigator.storage.persist()`)
- [ ] [Sonnet] Test save migration from an old version

## Phase 5: GitHub backup

How it works: the game writes your save through the GitHub API into a **second, private** repo.

- [ ] Create a private repo for saves
- [ ] Create a fine-grained access token: only that repo, only "Contents: read and write", with an expiry date
- [ ] [Opus] "Back up" and "Restore" buttons, and a settings screen to paste the token
- [ ] [Opus] Conflict handling: show date and progress of both saves and ask before overwriting
- [ ] [Opus] Security review of token handling (`/security-review`)

Security rules:
- The token is typed into the app on your phone. It never goes into the code, a commit or a chat with Claude.
- It is stored apart from the save, so exports never contain it.
- All your GitHub Pages sites share one web origin and can read each other's stored data. Only publish pages you trust there.
- On iPhone, the home screen app has its own storage, so enter the token inside the installed app.

**Done when:** you delete the app, reinstall, restore, and your empire is back.

## Phase 6: More cities

- [ ] [Opus] Design: what makes each city different (prices, demand, space), how to unlock, shared or separate money
- [ ] [Opus] Save migration for the new fields
- [ ] [Sonnet] World map and city switching
- [ ] [Sonnet] Background income from cities you are not viewing
- [ ] [Haiku] Add further cities as data

## Phase 7: Polish (pick what you like)

- [ ] [Sonnet] Better graphics (sprites or isometric view)
- [ ] [Sonnet] Sounds, vibration, animations
- [ ] [Sonnet] Short tutorial
- [ ] [Sonnet] Events, managers, competitors

## Testing on your phone

- On the Mac: `python3 -m http.server 8000`, open `http://localhost:8000`.
- On the phone: use the GitHub Pages address. Offline mode and install need HTTPS, so a local network address is not enough.
