import { readFileSync } from 'node:fs';

export const pages = JSON.parse(readFileSync(new URL('routes.json', import.meta.url), 'utf8'));
export const locales = ['ru', 'ky'];
export const pathFor = (lang, name) => (lang === 'ky' ? '/ky/' : '/') + (name === 'home' ? '' : name + '/');
export const routes = locales.flatMap((lang) =>
  Object.keys(pages).map((name) => ({
    lang,
    name,
    path: pathFor(lang, name),
    info: pages[name],
    meta: pages[name][lang],
  })),
);
export const preview = 'https://arkapro.stride.kg';
const url = new URL(process.env.PUBLIC_SITE_URL || 'https://arkaprokg.com');
if (url.protocol !== 'https:' || url.href !== url.origin + '/')
  throw Error('PUBLIC_SITE_URL must be an HTTPS origin');
export const origin = url.origin;
export const noindex = origin === preview || process.env.PREVIEW_MODE !== 'false';
