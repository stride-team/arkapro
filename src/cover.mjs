// The drawing shares the projection and aspect ratio of the façade in the daylight scene.
const diagram = (ky) => {
  const ribs = Array.from({ length: 11 }, (_, i) => {
    const z = i / 10;
    return `<use href="#section-rib" transform="translate(${570 * z} ${145 * z}) scale(${1 - 0.21 * z})" />`;
  }).join('');
  const courses = Array.from({ length: 17 }, (_, i) => {
    const x = 756 + i * 48;
    return `<path d="M${x} 761 l${625 - i * 11} -63" />`;
  }).join('');
  return `<svg class="projection" viewBox="0 0 1748 900" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <path id="section-rib" d="M755 740C779 483 913 177 1136 177C1334 177 1493 450 1526 763"/>
    <clipPath id="section-edge"><use href="#section-rib"/></clipPath>
    <pattern id="paper-grid" patternUnits="userSpaceOnUse" width="20" height="20"><path d="M0 20 V0 H20" stroke="#aec9d9" stroke-opacity=".23" stroke-width=".85"/></pattern>
  </defs>
  <g clip-path="url(#section-edge)">
    <rect x="730" y="150" width="840" height="620" fill="#0d1b26" fill-opacity=".96"/>
    <rect x="730" y="150" width="840" height="620" fill="url(#paper-grid)"/>
    <g stroke="#b6daef" stroke-width="1.6" opacity=".52">${ribs}${courses}
      <path d="M741 729 1447 690M979 300 1580 310M924 362 1560 365M881 425 1500 421M834 529 1530 498M800 620 1590 566M1127 177 1748 203M750 713 1270 676"/>
    </g>
    <g stroke="#ffffff" stroke-width="2" opacity=".8">
      <path d="M958 744V505L1280 455V753M1280 455L1521 467" stroke-dasharray="8 6"/>
      <path d="M822 738V650L902 631V740M822 650L875 656L953 638L902 631M875 656V742M822 694L875 700L953 683M953 638V744M1335 755V605L1434 590V754M1335 605L1388 611L1480 595L1434 590M1388 611V755M1335 654L1388 660L1480 644M1335 704L1388 710L1480 692M1480 595V760"/>
    </g>
    <path d="M1136 150V781" stroke="#f4eeea" stroke-width="1.5" stroke-dasharray="14 6 3 6" opacity=".6"/>
  </g>
  <g stroke="#ff6123" stroke-width="4"><use href="#section-rib"/><path d="M755 740L1526 763"/></g>
  <g stroke="#fff" stroke-width="1.8"><path d="M790 603V636M1485 603V636M790 620H1485M800 614 790 620 800 626M1475 614 1485 620 1475 626"/></g>
  <rect x="982" y="592" width="310" height="55" rx="3" fill="#132633"/>
  <text x="1137" y="629" text-anchor="middle" fill="white" font-size="27" letter-spacing="-.6">${ky ? 'Мамычасыз аралык' : 'Пролёт без колонн'}</text>
  </svg>`;
};
const icons = [
  'M3 31V22Q3 7 18 5Q33 7 33 22V31H3ZM18 5H30Q45 7 45 21V28L33 31M26 6Q38 10 39 22V29M11 31V18H25V31M12 22H24M12 25H24',
  'M3 31V23Q3 8 23 5Q43 8 43 23V31H3ZM4 24H42M14 30V24M32 30V24M19 24V15H27V24M21 19H25M23 20V24M10 25L5 30M37 25L42 30',
  'M3 31V21Q3 7 19 7Q36 7 36 21V31M3 31H44V14H35M36 23H44M8 31V19H14V31M20 31V19H29V31M36 14V4H40V14M2 31H45',
  'M2 31H45M4 27V20Q5 5 22 5Q39 5 40 20V27M10 30V23L15 21L18 13H27L30 22L36 24V30M19 21H29M17 22V30M28 23V30M22 13V21M9 25H15M30 25H37',
];
const arrow = (d) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="${d}"/></svg>`;
export function cover(lang) {
  const ky = lang === 'ky',
    base = ky ? '/ky/' : '/';
  const t = (ru, kg) => (ky ? kg : ru);
  const scenes = [
    [
      'ala-too-1748.webp',
      'ala-too-1080.webp',
      t('Склады', 'Кампалар'),
      t('Арочный склад у подножия гор Кыргызстана', 'Кыргызстандын тоо этегиндеги аркалуу кампа'),
      'warehouse',
    ],
    [
      'sport.jpg',
      'sport-900.jpg',
      'Спорт',
      t('Спортивный зал под арочным сводом', 'Арка алдындагы спорт залы'),
      'sport',
    ],
    [
      'factory.jpg',
      'factory-900.jpg',
      t('Производство', 'Өндүрүш'),
      t('Производственная линия в ангаре', 'Ангардагы өндүрүш линиясы'),
      'factory',
    ],
    [
      'farm.jpg',
      'farm-900.jpg',
      t('Сельхозтехника', 'Айыл чарба техникасы'),
      t('Комбайн и трактор под одной крышей', 'Бир чатырдын алдындагы комбайн жана трактор'),
      'farm',
    ],
  ];
  const paths = ['sklady', 'sport', 'proizvodstvo', 'selhoztehnika'];
  const scenesNav = scenes
    .map(([name, sm, title, desc, type], i) => {
      const caption = `<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 48 36" stroke-width="1.55" stroke-linejoin="round"><path d="${icons[i]}"/></svg><span>${title}</span>`;
      return `<button type="button" class="thumb" data-type="${type}" data-photo="/assets/${name}" data-sm="/assets/${sm}" data-desc="${desc}" aria-pressed="${!i}">${caption}</button><a class="scene-link" href="${base}${paths[i]}/">${caption}</a>`;
    })
    .join('\n');
  return `<section class="hero" id="hero" aria-label="${t('Варианты ангаров', 'Ангарлардын түрлөрү')}">
    <div class="panorama">
      <div class="daylight">
        <picture>
          <source media="(max-width: 579px)" srcset="/assets/ala-too-720.webp 720w, /assets/ala-too-1080.webp 1080w" sizes="180vw">
          <img src="/assets/ala-too-1748.webp" srcset="/assets/ala-too-1080.webp 1080w, /assets/ala-too-1748.webp 1748w" sizes="(max-width: 760px) 141vw, 115vw" alt="${scenes[0][3]}" width="1748" height="900" fetchpriority="high">
        </picture>
        ${diagram(ky)}
      </div>
    </div>
    <div class="shade"></div>
    <div class="hero-inner bound"><div class="hero-copy">
      <div class="region">
        <svg viewBox="0 0 35 17" aria-hidden="true" width="34" height="17" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M1 15 10 4 19 15M14 9 21 2 33 15M20 15 26 8"/></svg>
        Кыргызстан
      </div>
      <h1><span><b>${t('Бескаркасные', 'Каркассыз')}</b></span> <span><b>${t('ангары', 'ангарлар')}<span class="period" aria-hidden="true">.</span></b></span></h1>
      <p>${t('Строим арочные ангары без внутренних колонн для бизнеса и спорта.', 'Бизнес жана спорт үчүн ички мамычалары жок аркалуу ангарларды курабыз.')}</p>
      <div class="actions">
        <a class="btn main-action" href="${base}razmery/"><span>${t('Запросить расчёт', 'Эсептөөнү сурануу')}</span>${arrow('M5 19 19 5M5 5H19V19')}</a>
        <a href="#arch" class="how" aria-label="${t('Как устроен ангар, посмотреть 3D-модель', 'Ангардын түзүлүшү, 3D моделин көрүү')}">${arrow('M2.5 7 12 2l9.5 5v10L12 22l-9.5-5zM2.5 7 12 12l9.5-5M12 12v10M7 4.7l9.5 5.1')}${t('3D-модель', '3D модель')}</a>
      </div>
    </div></div>
    <div class="diagram-layer">
      <button type="button" class="reveal" data-section aria-pressed="false">
        <span class="reveal-icon">${arrow('M12 4v16M4 12h16')}</span>
        <span class="reveal-label"><span>${t('Показать разрез', 'Кесилишин көрүү')}</span><span>${t('Скрыть разрез', 'Кесилишин жашыруу')}</span></span>
      </button>
    </div>
    <div class="hero-foot bound">
      <div class="thumbs" role="group" aria-label="${t('Назначение ангара', 'Ангардын максаты')}">
        ${scenesNav}
      </div>
      <div class="controls">
        <div class="meter" aria-hidden="true"><span id="num">01</span><span class="track"><b></b></span><span>04</span></div>
        <button type="button" class="circle prev" aria-label="${t('Предыдущая визуализация', 'Мурунку сүрөт')}">${arrow('M21 12H3m8-8-8 8 8 8')}</button>
        <button type="button" class="circle next" aria-label="${t('Следующая визуализация', 'Кийинки сүрөт')}">${arrow('M3 12h18M13 4l8 8-8 8')}</button>
      </div>
    </div>
    <p class="sr" id="slide-live" aria-live="polite"></p>
  </section>`;
}
