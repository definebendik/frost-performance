import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { VERSION, CHANGES } from '../js/version.js';
import { LIBRARY } from '../js/library.js';
import { figure, hasFigure } from '../js/figure.js';
import { VIDEOS } from '../js/videos.js';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('versjonsnummeret er likt overalt', () => {
  assert.equal(CHANGES[0].v, VERSION); assert.equal(JSON.parse(read('package.json')).version, VERSION + '.0');
  assert.ok(read('sw.js').includes(`'frost-v${VERSION}'`)); assert.match(read('CHANGELOG.md').match(/^## v[\d.]+/m)[0], new RegExp(`v${VERSION.replace('.', '\\.')}$`));
});
test('alle filer ligger i hurtiglageret', () => { for (const f of readdirSync(new URL('../js', import.meta.url))) assert.ok(read('sw.js').includes(`'js/${f}'`), f); });
test('figurer og videoer hører til øvelser som finnes', () => {
  const ids = new Set(LIBRARY.map((e) => e.id));
  for (const [id, v] of Object.entries(VIDEOS)) { assert.ok(ids.has(id), id); assert.match(v.url, /^https:\/\/www\.(youtube\.com\/watch\?v=[\w-]{11}|mayoclinic\.org\/.+)$/); }
  let n = 0; for (const id of ids) if (hasFigure(id)) { n++; for (const s of [figure(id, { move: true }), figure(id, { at: 0 })]) assert.ok(!/NaN|undefined/.test(s), id); }
  assert.ok(n >= ids.size - 2, String(n));
});
