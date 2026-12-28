import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { routes, pathFor, origin, noindex } from './src/site.mjs';

export const loadPages = () =>
  new Map(routes.map(({ path }) => [path, readFileSync('dist' + path + 'index.html', 'utf8')]));
const text = (value) =>
  value
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
export function check(pages) {
  assert.equal(pages.size, routes.length);
  const titles = new Set(),
    descriptions = new Set(),
    assets = new Set();
  let links = 0;
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, routes.length);
  assert.equal(readFileSync('dist/robots.txt', 'utf8').includes('Disallow: /'), noindex);
  for (const { lang, name, path, meta, info } of routes) {
    const html = pages.get(path);
    const requireText = (needle) => assert.ok(html.includes(needle), path + ' missing ' + needle);
    assert.ok(!/__ARKA_ASSET_|\.chatgpt\.site|\{\{|href="#\//.test(html), path + ' unresolved template');
    requireText(`<html lang="${lang}">`);
    requireText(`<link rel="canonical" href="${origin + path}">`);
    assert.equal(html.includes('name="robots" content="noindex'), noindex);
    assert.match(info.lastModified, /^\d{4}-\d{2}-\d{2}$/, path + ' last modified date');
    assert.ok(sitemap.includes(`<loc>${origin + path}</loc><lastmod>${info.lastModified}</lastmod>`), path);
    for (const locale of ['ru', 'ky', 'x-default'])
      requireText(`hreflang="${locale}" href="${origin + pathFor(locale, name)}"`);
    requireText(`href="${pathFor(lang === 'ru' ? 'ky' : 'ru', name)}" hreflang=`);
    const heads = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g) || [];
    assert.equal(heads.length, 1, path + ' H1');
    if (name === 'home')
      assert.equal(text(heads[0]), lang === 'ru' ? 'Бескаркасные ангары в Бишкеке.' : 'Бишкектеги каркассыз ангарлар.');
    if (name === 'galereya') assert.equal(text(heads[0]), 'Портфолио');
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(
      title && description && !titles.has(title) && !descriptions.has(description),
      path + ' metadata',
    );
    titles.add(title);
    descriptions.add(description);
    const graph = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
    assert.equal(graph.find((node) => node['@type'] === 'WebPage')?.url, origin + path);
    if (meta.service) {
      requireText(`href="${pathFor(lang, 'razmery')}?type=${info.id}"`);
      assert.ok(graph.some((node) => node['@type'] === 'Service' && node.name === meta.service));
    }
    if (info.published) {
      const article = graph.find((node) => node['@type'] === 'Article');
      assert.equal(article?.headline, text(heads[0]), path + ' article headline');
      assert.equal(article?.datePublished, info.published, path + ' article publication date');
      requireText(`<time datetime="${info.published}">`);
      requireText(`href="${pathFor(lang, 'stati')}"`);
    }
    const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
    assert.equal(ids.length, new Set(ids).size, path + ' duplicate ID');
    for (const tag of ['header', 'footer']) {
      const part = html.split('<' + tag)[1].split('</' + tag + '>')[0];
      assert.ok(part.includes('/assets/mark.svg') && part.includes('Портфолио'), path + ' ' + tag);
    }
    for (const value of [
      'tel:+996508832222',
      'tel:+996774832222',
      'https://wa.me/996503040685',
      'mailto:begmatov111@mail.ru',
      'https://www.instagram.com/arkapro.kg/',
    ])
      requireText('href="' + value + '"');
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
      if (/^(?:tel:|mailto:|https:)/.test(href)) continue;
      const url = new URL(href, origin + path);
      assert.ok(url.origin === origin && pages.has(url.pathname), path + ' bad link ' + href);
      if (url.hash)
        assert.ok(
          pages.get(url.pathname).includes('id="' + url.hash.slice(1) + '"'),
          path + ' bad anchor ' + href,
        );
      links++;
    }
    for (const [asset] of html.matchAll(/\/assets\/[a-z0-9_./-]+/gi)) assets.add(asset);
  }
  for (const path of assets) assert.ok(statSync('dist' + path).size > 0, path);
  return { routes: pages.size, links, assets: assets.size, origin, noindex };
}
if (import.meta.url === pathToFileURL(resolve(process.argv[1])).href) console.log(check(loadPages()));
