(() => {
  'use strict';
  const $ = (s, par = document) => par.querySelector(s),
    $$ = (s, par = document) => Array.from(par.querySelectorAll(s)),
    reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function swipe(el, step) {
    let start;
    el.addEventListener(
      'touchstart',
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    el.addEventListener(
      'touchcancel',
      () => {
        start = null;
      },
      { passive: true },
    );
    el.addEventListener(
      'touchend',
      (e) => {
        if (!start) return;
        const dx = start.clientX - e.changedTouches[0].clientX,
          dy = start.clientY - e.changedTouches[0].clientY;
        start = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > 1.4 * Math.abs(dy)) step(dx > 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  const menu = $('#panel'),
    menuButton = $('.hamb'),
    drop = $('.drop');
  menuButton.addEventListener('click', () => {
    drop.open = false;
    menuButton.setAttribute('aria-expanded', 'true');
    menu.showModal();
  });
  $('.menuclose').onclick = () => menu.close();
  menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) menu.close();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!drop.contains(e.target)) drop.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drop.open) {
      drop.open = false;
      $('summary', drop).focus();
    }
  });
  drop.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !drop.contains(e.relatedTarget)) drop.open = false;
  });
  const observer =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries)
              if (entry.isIntersecting) {
                entry.target.classList.add('seen');
                observer.unobserve(entry.target);
              }
          },
          { threshold: 0.025, rootMargin: '0px 0px 0px 0px' },
        )
      : null;
  if (!reduce.matches && observer)
    $$('[data-rise]').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('entering');
        observer.observe(el);
      }
    });
  const hero = $('.hero'),
    panorama = $('.panorama');
  if (panorama && !hero && !reduce.matches) {
    let frame = 0;
    const move = () => {
      frame = 0;
      const n = reduce.matches ? 0 : scrollY;
      if (n <= innerHeight * 1.5)
        panorama.style.setProperty(
          '--shift',
          Math.max(0, Math.min(175, n * (innerWidth > 760 ? 0.21 : 0.11))) + 'px',
        );
    };
    addEventListener(
      'scroll',
      () => {
        if (!frame) frame = requestAnimationFrame(move);
      },
      { passive: true },
    );
    move();
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      panorama?.style.removeProperty('--shift');
      $$('.entering').forEach((el) => el.classList.add('seen'));
    }
  });
  if (hero) {
    const thumbs = $$('.thumb'),
      num = $('#num'),
      live = $('#slide-live'),
      bar = $('.track b'),
      button = $('[data-section]', hero),
      request = $('.main-action', hero),
      sizePath = request.getAttribute('href');
    function section(on) {
      button.setAttribute('aria-pressed', String(on));
      hero.classList.toggle('with-section', on);
      live.textContent = on
        ? document.documentElement.lang === 'ky'
          ? 'Ангардын кесилиши. Өзүн көтөрүп турган арканын ичинде мамыча да, ферма да жок.'
          : 'Разрез ангара. Самонесущий свод без внутренних колонн и ферм.'
        : thumbs[0].dataset.desc;
    }
    button.onclick = () => section(!hero.classList.contains('with-section'));
    hero.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hero.classList.contains('with-section')) section(false);
    });
    let index = 0,
      ticket = 0,
      displayed = 0;
    function select(to) {
      const value = (to + thumbs.length) % thumbs.length;
      if (value === index) return;
      const current = ++ticket;
      index = value;
      const data = thumbs[value].dataset;
      const image = value ? new Image() : null;
      if (image) {
        image.className = 'photo-hero';
        image.alt = data.desc;
        image.src = innerWidth <= 730 ? data.sm : data.photo;
      }
      const ready = () => {
        if (current !== ticket) return;
        displayed = value;
        const prior = $$('.photo-hero', panorama);
        prior.forEach((im) => im.setAttribute('aria-hidden', 'true'));
        if (image) panorama.append(image);
        section(false);
        button.hidden = !!value;
        $('.daylight', hero).setAttribute('aria-hidden', String(!!value));
        request.setAttribute('href', sizePath + '?type=' + data.type);
        hero.classList.toggle('alt', value !== 0);
        live.textContent = data.desc;
        num.textContent = String(value + 1).padStart(2, '0');
        bar.style.transform = 'translateX(' + value * 100 + '%)';
        const linkFocused = document.activeElement?.matches('.scene-link');
        thumbs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === value)));
        if (linkFocused) thumbs[value].nextElementSibling.focus({ preventScroll: true });
        const remove = () => prior.forEach((im) => im.remove());
        const layer = image || prior.at(-1);
        if (reduce.matches || !layer) {
          remove();
          return;
        }
        const ani = layer.animate(
          [
            { clipPath: 'ellipse(0% 0% at 70% 100%)', transform: 'scale(1.09)' },
            { clipPath: 'ellipse(130% 155% at 70% 100%)', transform: 'scale(1)' },
          ],
          { duration: 760, easing: 'cubic-bezier(.4,0,.08,1)', direction: image ? 'normal' : 'reverse' },
        );
        ani.finished.then(remove, remove);
      };
      if (!image) return ready();
      image.decode().then(ready, () => {
        if (current === ticket) {
          if (image.naturalWidth) ready();
          else index = displayed;
        }
      });
    }
    $('.prev').onclick = () => select(index - 1);
    $('.next').onclick = () => select(index + 1);
    thumbs.forEach(
      (b, i) =>
        (b.onclick = () => {
          select(i);
          if (i === 0) request.setAttribute('href', sizePath + '?type=warehouse');
        }),
    );
    swipe(hero, (step) => select(index + step));
    hero.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const value = (index + (e.key === 'ArrowRight' ? 1 : -1) + thumbs.length) % thumbs.length;
        if (e.target.matches('.thumb')) thumbs[value].focus({ preventScroll: true });
        select(value);
      }
    });
  }
  const solutions = $('.home-sol .solutions-grid');
  if (solutions) {
    const rows = $$('.solution', solutions);
    const show = (row) => rows.forEach((el) => el.classList.toggle('is-current', el === row));
    rows.forEach((row) => {
      row.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') show(row);
      });
      row.addEventListener('focus', () => show(row));
    });
    show(rows[0]);
  }
  $$('[data-arch-wrap]').forEach((wrap) => {
    const list = $$('[data-phase]', wrap);
    list.forEach((el, i) =>
      el.addEventListener('click', () => {
        list.forEach((button, j) => button.setAttribute('aria-expanded', String(j === i)));
      }),
    );
  });
  $$('.qa').forEach((group) =>
    $$('details', group).forEach((d) =>
      d.addEventListener('toggle', () => {
        if (d.open)
          $$('details', group).forEach((v) => {
            if (d !== v) v.open = false;
          });
      }),
    ),
  );
  const light = $('.lightbox');
  if (light) {
    swipe(light, (step) => show(current + step));
    const shots = $$('.shot'),
      filters = $$('[data-filter]');
    let current = 0;
    function show(idx) {
      const visible = shots.filter((b) => !b.hidden);
      current = (idx + visible.length) % visible.length;
      const { file, label } = visible[current].dataset;
      for (const button of $$('.previous-light,.next-light', light)) button.hidden = visible.length < 2;
      const im = $('img', light);
      im.src = file;
      im.alt = label;
      $('[aria-live]', light).textContent = label;
      if (!light.open) light.showModal();
      if (!reduce.matches)
        im.animate(
          [
            { opacity: 0, transform: 'scale(.97)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 380, easing: 'ease-out' },
        );
    }
    filters.forEach(
      (f) =>
        (f.onclick = () => {
          filters.forEach((btn) => btn.setAttribute('aria-pressed', String(btn === f)));
          shots.forEach(
            (btn) => (btn.hidden = f.dataset.filter !== 'all' && btn.dataset.set !== f.dataset.filter),
          );
        }),
    );
    shots.forEach((shot) => (shot.onclick = () => show(shots.filter((b) => !b.hidden).indexOf(shot))));
    $('.close-light', light).onclick = () => light.close();
    $('.previous-light', light).onclick = () => show(current - 1);
    $('.next-light', light).onclick = () => show(current + 1);
    light.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(current + 1);
      if (e.key === 'ArrowLeft') show(current - 1);
    });
    light.addEventListener('click', (e) => {
      if (e.target === light || e.target.classList.contains('lightbox-content')) light.close();
    });
  }
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      drop.open = false;
      menu.close();
      if (light) light.close();
    }
  });
})();
