(() => {
  const panel = document.querySelector('.floating-socials');
  if (!panel) return;
  const toggle = panel.querySelector('.fs-toggle');
  const top = panel.querySelector('[data-fs-top]');
  const mobile = window.matchMedia('(max-width: 700px)');
  const setOpen = (open) => {
    panel.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? toggle.dataset.closeLabel : toggle.dataset.openLabel);
  };
  setOpen(mobile.matches);
  mobile.addEventListener('change', () => setOpen(mobile.matches));
  toggle.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && mobile.matches) setOpen(false); });
  document.addEventListener('click', (event) => { if (mobile.matches && !panel.contains(event.target)) setOpen(false); });
  const updateTop = () => top.classList.toggle('is-visible', window.scrollY > 300);
  window.addEventListener('scroll', updateTop, { passive: true });
  updateTop();
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }));
})();

