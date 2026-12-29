import { floatingContacts } from './floating-contacts.mjs';
import { cover } from './cover.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pages, routes, pathFor, noindex, origin } from './site.mjs';

function write(path, data) {
  const file = new URL('../dist' + path, import.meta.url);
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, data.trim() + '\n');
}
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const bishkek = {
  '@type': 'City',
  name: 'Бишкек',
  containedInPlace: { '@type': 'Country', name: 'Кыргызстан' },
};
const brand = {
  '@type': 'Organization',
  '@id': origin + '/#brand',
  name: 'ARKA PRO',
  url: origin + '/',
  logo: origin + '/assets/mark.svg',
  email: 'begmatov111@mail.ru',
  telephone: ['+996508832222', '+996774832222'],
  areaServed: bishkek,
  sameAs: ['https://www.instagram.com/arkapro.kg/'],
};
const website = {
  '@type': 'WebSite',
  '@id': origin + '/#website',
  url: origin + '/',
  name: brand.name,
  publisher: { '@id': brand['@id'] },
};
const graphFor = ({ lang, name, path, info, meta }) => {
  const pageId = origin + path + '#page';
  const graph = [
    brand,
    website,
    {
      '@type': 'WebPage',
      '@id': pageId,
      url: origin + path,
      name: meta.title,
      description: meta.description,
      inLanguage: lang,
      isPartOf: { '@id': website['@id'] },
      publisher: { '@id': brand['@id'] },
    },
  ];
  if (name !== 'home') {
    const section = meta.service ? 'angary' : info.published ? 'stati' : null;
    const crumbs = section ? ['home', section, name] : ['home', name];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((slug, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: pages[slug][lang].label || (lang === 'ru' ? 'Главная' : 'Башкы бет'),
        item: origin + pathFor(lang, slug),
      })),
    });
  }
  if (meta.service)
    graph.push({
      '@type': 'Service',
      name: meta.service,
      provider: { '@id': brand['@id'] },
      areaServed: bishkek,
      description: meta.description,
      url: origin + path,
    });
  if (info.published)
    graph.push({
      '@type': 'Article',
      '@id': origin + path + '#article',
      mainEntityOfPage: { '@id': pageId },
      headline: meta.title.replace(' | ARKA PRO', ''),
      description: meta.description,
      image: origin + '/assets/' + info.image,
      inLanguage: lang,
      datePublished: info.published,
      dateModified: info.lastModified,
      author: { '@id': brand['@id'] },
      publisher: { '@id': brand['@id'] },
    });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
};
function render(page) {
  const { lang, name, path, info, meta } = page;
  const read = (part) => readFileSync(new URL(`./${lang}/${part}.html`, import.meta.url), 'utf8').trim();
  const same = pathFor(lang, 'razmery');
  const ru = pathFor('ru', name),
    ky = pathFor('ky', name);
  const alternate = lang === 'ru' ? ky : ru;
  const html = read('pages/' + name);
  const model = html.includes('{{arch}}');
  const size = name === 'razmery';
  const header = read('header')
    .replace('{{tone}}', meta.service || name === 'home' ? '' : ' solid')
    .replace('{{other}}', alternate);
  const main = html
    .replace('{{cover}}', () => cover(lang))
    .replace('{{arch}}', () =>
      read('arch').replace('{{archLink}}', read(name === 'tehnologiya' ? 'arch-size' : 'arch-tech')),
    )
    .replace('{{call}}', () => read('call'));
  let body = `${header}\n<main id="main" tabindex="-1">\n${main}\n</main>\n${read('footer')}`;
  if (meta.service) body = body.replaceAll(`href="${same}"`, `href="${same}?type=${info.id}"`);
  body = body.replaceAll(
    `href="${path}" class="u-link"`,
    `href="${path}" aria-current="page" class="u-link"`,
  );
  body += floatingContacts(lang);
  const title = escape(meta.title),
    description = escape(meta.description);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#e0e7ec">
${noindex ? '<meta name="robots" content="noindex, nofollow, noarchive">' : ''}
<link rel="canonical" href="${origin + path}">
<link rel="alternate" hreflang="ru" href="${origin + ru}">
<link rel="alternate" hreflang="ky" href="${origin + ky}">
<link rel="alternate" hreflang="x-default" href="${origin + ru}">
<meta property="og:type" content="${info.published ? 'article' : 'website'}">
<meta property="og:site_name" content="ARKA PRO">
<meta property="og:locale" content="${lang === 'ky' ? 'ky_KG' : 'ru_KG'}">
<meta property="og:url" content="${origin + path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}/assets/${info.image}">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/golostext.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/oswald.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/floating-contacts.css">
<script defer src="/assets/floating-contacts.js"></script>
${name === 'home' ? '<link rel="stylesheet" href="/assets/cover.css">' : ''}
${size ? '<link rel="stylesheet" href="/assets/selector.css">' : ''}
<script type="application/ld+json">${graphFor(page)}</script>
<script defer src="/assets/site.js"></script>
${model ? '<script defer src="/assets/arch.js"></script>' : ''}
${size ? '<script defer src="/assets/selector.js"></script>' : ''}
</head>
<body class="route-${info.id}" data-route="${info.id}">
${body}
</body>
</html>`;
}
for (const file of ['floating-contacts.css', 'floating-contacts.js']) write('/assets/' + file, readFileSync(new URL(file, import.meta.url), 'utf8'));
for (const page of routes) write(page.path + 'index.html', render(page));
write(
  '/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(({ path, info }) => `  <url><loc>${origin + path}</loc><lastmod>${info.lastModified}</lastmod></url>`).join('\n')}
</urlset>`,
);
write(
  '/robots.txt',
  noindex ? 'User-agent: *\nDisallow: /' : `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml`,
);
console.log('Built', routes.length, 'pages for', origin, noindex ? '(preview, noindex)' : '(indexable)');

