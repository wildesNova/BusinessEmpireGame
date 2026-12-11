import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const list = readFileSync(new URL('sw.js', root), 'utf8').match(/const FILES = \[([^\]]*)\]/)[1];
const cached = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);

test('every cached file exists', () => {
  for (const file of cached) assert.ok(existsSync(new URL(file, root)), file);
});

test('every shipped file is cached for offline play', () => {
  const shipped = ['index.html', 'styles.css', 'manifest.json'];
  for (const dir of ['src', 'icons']) {
    if (!existsSync(new URL(dir, root))) continue;
    for (const f of readdirSync(new URL(dir, root), { recursive: true })) {
      if (/\.(js|css|png|svg|json)$/.test(f)) shipped.push(`${dir}/${f}`);
    }
  }
  for (const file of shipped) assert.ok(cached.includes(file), `add ${file} to FILES in sw.js`);
});
