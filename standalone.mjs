import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { createHash } from 'node:crypto';
import { check, loadPages } from './check.mjs';

const pages = loadPages();
check(pages);
const types = {
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.txt': 'text/plain',
};
const assets = {};
for (const path of readdirSync('dist/assets', { recursive: true }).sort()) {
  const type = types[extname(path)];
  if (!type) continue;
  const url = '/assets/' + path.replaceAll('\\', '/');
  assets[url] = { type, data: readFileSync('dist' + url, 'base64') };
}
function preview(pages, assets) {
  const urls = Object.create(null);
  function materialize(text) {
    return text.replace(/(?<![\w./:-])\/assets\/[\w./-]+/g, (name) => {
      if (!urls[name]) throw Error('Missing asset ' + name);
      return urls[name];
    });
  }
  for (const isCSS of [false, true])
    for (const [path, { type, data }] of Object.entries(assets)) {
      if ((type === 'text/css') !== isCSS) continue;
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      const content = isCSS ? materialize(new TextDecoder().decode(bytes)) : bytes;
      urls[path] = URL.createObjectURL(new Blob([content], { type }));
    }
  const frame = document.querySelector('iframe');
  const positions = new Map();
  let current;
  function view(anchor) {
    const child = frame.contentWindow;
    const doc = frame.contentDocument;
    const target = doc.getElementById(anchor.replace(/^#/, ''));
    if (target) {
      target.scrollIntoView();
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
    } else child.scrollTo(0, positions.get(current) || 0);
  }
  window.openPage = (target) => {
    if (location.hash === '#' + target) view(target.includes('#') ? target.slice(target.indexOf('#')) : '');
    else location.hash = target;
  };
  window.frameReady = (child, anchor) => {
    if (child !== frame.contentWindow) return;
    document.title = child.document.title;
    document.documentElement.lang = child.document.documentElement.lang;
    child.requestAnimationFrame(() => child.requestAnimationFrame(() => view(anchor)));
  };
  function bridge(path, query, anchor) {
    window.__ARKA_OFFLINE__ = true;
    window.__ARKA_QUERY__ = query;
    document.addEventListener('click', (e) => {
      const href = e.target.closest('a')?.getAttribute('href');
      if (!href) return;
      if (href.startsWith('/')) {
        e.preventDefault();
        parent.openPage(href);
      }
      if (href.startsWith('#')) {
        e.preventDefault();
        parent.openPage(path + query + href);
      }
    });
    document.addEventListener('DOMContentLoaded', () => parent.frameReady(window, anchor), { once: true });
  }
  function render() {
    const target = location.hash.slice(1);
    const address = new URL(
      target.startsWith('/') && !target.startsWith('//') ? target : '/',
      'https://offline.invalid',
    );
    const path = Object.hasOwn(pages, address.pathname) ? address.pathname : '/';
    const next = path + address.search;
    if (current === next) {
      view(address.hash);
      return;
    }
    if (current) positions.set(current, frame.contentWindow.scrollY);
    current = next;
    const policy =
      "default-src 'none'; style-src blob: 'unsafe-inline'; script-src blob: 'unsafe-inline'; img-src blob: data:; font-src blob:; form-action 'none'; base-uri 'none'";
    const args = JSON.stringify([path, address.search, address.hash]).replaceAll('<', '\\u003c');
    const setup = `<meta http-equiv="Content-Security-Policy" content="${policy}"><script>(${bridge})(...${args})<\/script>`;
    // Keep the external link available without loading the remote tool in the offline preview.
    const page = pages[path].replace(/<iframe class="constructor-frame"[^>]*><\/iframe>/, '');
    frame.srcdoc = materialize(page).replace('<head>', () => '<head>' + setup);
  }
  addEventListener('hashchange', render);
  render();
}
const data = JSON.stringify([Object.fromEntries(pages), assets]).replaceAll('<', '\\u003c');
const hash = createHash('sha256').update(data).digest('hex');
const file = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="snapshot" content="${hash}"><title>ARKA PRO</title>
<style>body,html,iframe{border:0;padding:0;margin:0;width:100%;height:100%;overflow:hidden;background:#0b1726}iframe{display:block;height:100dvh}</style>
</head><body><iframe title="ARKA PRO" allow="fullscreen"></iframe>
<script>(${preview})(...${data});</script></body></html>`;
const outputPath = process.env.STANDALONE_FILE || 'ARKA-PRO.html';
writeFileSync(outputPath, file);
console.log(outputPath, pages.size, 'pages,', Object.keys(assets).length, 'embedded files. Snapshot', hash);
