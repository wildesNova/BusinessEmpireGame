# Business Game

Phone PWA: city-builder tycoon. Grow a business empire slowly, later expand to more cities. Saves back up to a private GitHub repo.

Roadmap and task list: `PLAN.md`. Read only the current phase; tick tasks when done. Each task is tagged with a model; if the current model differs from the tag, say so before starting.

## Stack
- Plain HTML/CSS/JS (ES modules), no build step, no dependencies
- Canvas 2D tile map, HTML menus, touch-first, portrait
- `src/core` (pure logic, no DOM), `src/data`, `src/render`, `src/ui`, `src/storage`
- Hosted on GitHub Pages (subpath, so use relative URLs)

## Commands
- Run: `python3 -m http.server 8000`
- Test: `node --test`

## Rules
- Game state holds a list of cities from the start.
- Saves are versioned; any format change needs a migration and a test.
- Bump the service worker cache version on every release.
- Never put a GitHub token in code, commits, exports or logs.
