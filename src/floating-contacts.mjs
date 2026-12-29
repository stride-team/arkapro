const icons = {
  whatsapp: '<path fill="currentColor" stroke="none" d="M12.09 1a10.92 10.92 0 0 0-9.53 16.26L1 23l5.86-1.54A10.92 10.92 0 1 0 12.09 1Zm0 1.94A8.98 8.98 0 1 1 7 19.42l-3.24.85.87-3.16a8.98 8.98 0 0 1 7.46-14.17Z" fill-rule="evenodd"/><path fill="currentColor" stroke="none" d="M8.8 6.6c-.6 0-1.7 1.2-1.7 2.7 0 3.1 5.5 8.2 8.7 8.2 1.4 0 2.5-1.4 2.5-2.2 0-.3-.2-.5-.6-.7l-2.6-1.2-1.3 1.5c-2.1-.9-3.4-2.2-4.3-4.1l1.2-1.4-1.2-2.6c-.1-.3-.4-.3-.7-.2Z"/>',
  phone: '<path fill="currentColor" stroke="none" d="M6.6 2.4c.7-.4 1.3-.3 1.7.4l2.1 3.8c.4.7.3 1.3-.3 1.8L8.2 10.2a15.3 15.3 0 0 0 5.7 5.7l1.8-2c.5-.5 1.1-.6 1.8-.2l3.8 2.1c.7.4.8 1 .4 1.7l-1.1 2.2c-.8 1.6-2.4 2.3-4.1 1.8A22.1 22.1 0 0 1 2.6 7.6C2.1 5.9 2.8 4.3 4.4 3.5Z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.8" cy="6.2" r="1.2" fill="currentColor"/>',
  map: '<defs><clipPath id="arka-floating-map"><circle cx="12" cy="12" r="12"/></clipPath></defs><g clip-path="url(#arka-floating-map)" stroke="none"><circle cx="12" cy="12" r="12" fill="#91cc20"/><path d="M-1 17.5 25 8.5V25H-1Z" fill="#20ad51"/><path d="M-2 17.5 26 8.2 M4.5 14.8 8.1 25 M18.2 -2 21.7 10" fill="none" stroke="#fff" stroke-width="1.8"/><g transform="translate(12 12) scale(1.18) translate(-12 -12)"><path d="M12 4.1a6.1 6.1 0 0 0-6.1 6.1c0 4.1 6.1 10.5 6.1 10.5s6.1-6.4 6.1-10.5A6.1 6.1 0 0 0 12 4.1Z" fill="#17364d" stroke="#fff" stroke-width="1.25"/><circle cx="12" cy="10" r="2.05" fill="#fff"/></g></g>',
  top: '<path d="M12 20V4m-7 7 7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  toggle: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
const svg = (key) => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icons[key] + '</svg>';
export function floatingContacts(lang) {
  const ky = lang === 'ky';
  const labels = ky ? ['WhatsApp', '+996 508 83 22 22', '2ГИСтен көрүү', 'Жогору', 'Байланыштар', 'Жабуу', 'Instagram'] : ['WhatsApp', '+996 508 83 22 22', 'Мы в 2ГИС', 'Наверх', 'Контакты', 'Закрыть', 'Instagram'];
  const link = (key, href, external = false) => '<a class="fs-link fs-' + key + '" href="' + href + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '') + '><span>' + labels[{'whatsapp':0,'phone':1,'map':2,'instagram':6}[key]] + '</span>' + svg(key) + '</a>';
  return '<aside class="floating-socials" aria-label="' + labels[4] + '">' +
    link('whatsapp', 'https://wa.me/996503040685', true) +
    link('phone', 'tel:+996508832222') +
    link('instagram', 'https://www.instagram.com/arkapro.kg/', true) +
    link('map', 'https://2gis.kg/bishkek/search/ARKA%20PRO', true) +
    '<button class="fs-top" type="button" aria-label="' + labels[3] + '" data-fs-top><span>' + labels[3] + '</span>' + svg('top') + '</button>' +
    '<button class="fs-toggle" type="button" aria-label="' + labels[4] + '" data-open-label="' + labels[4] + '" data-close-label="' + labels[5] + '" aria-expanded="false">' + svg('toggle') + '</button></aside>';
}


