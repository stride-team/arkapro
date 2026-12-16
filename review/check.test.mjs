import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, loadPages } from '../check.mjs';

test('all pages and assets are connected', () => {
  const result = check(loadPages());
  assert.equal(result.routes, 26);
  assert.ok(result.links > 500 && result.assets >= 24);
});
for (const [condition, from, to] of [
  ['duplicate H1', '<h1>', '<h1>test</h1><h1>'],
  ['missing route', 'href="/sport/"', 'href="/missing/"'],
  ['missing anchor', 'href="#main"', 'href="#missing"'],
  ['missing translation', 'hreflang="ky"', 'hreflang="kz"'],
  ['missing logo', '/assets/mark.svg', '/assets/nonexistent.svg'],
  ['bad canonical', 'rel="canonical"', 'rel="other"'],
])
  test('rejects ' + condition, () => {
    const pages = loadPages();
    const original = pages.get('/');
    assert.ok(original.includes(from));
    pages.set('/', original.replace(from, to));
    assert.throws(() => check(pages));
  });
