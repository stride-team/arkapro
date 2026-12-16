(function () {
  'use strict';
  const lang = document.documentElement.lang.toLowerCase().startsWith('ky') ? 'ky' : 'ru';
  const strings = {
    ru: {
      labels: { warehouse: 'Склад', sport: 'Спорт', factory: 'Производство', farm: 'Сельхозтехника' },
      width: 'Ширина',
      length: 'Длина',
      clarify: 'Уточним',
      error: 'Укажите ширину и длину от 0,01 до 10 000 м или выберите «Пока не знаю размеры».',
      hello: 'Здравствуйте, ARKA PRO! Хочу обсудить проект ангара.',
      purpose: 'Назначение',
      unknown: 'Размеры: пока не определены.',
      dimensions: 'Размеры',
      area: 'Площадь основания',
      city: 'Город',
      comment: 'Комментарий',
    },
    ky: {
      labels: { warehouse: 'Кампа', sport: 'Спорт', factory: 'Өндүрүш', farm: 'Айыл чарба техникасы' },
      width: 'Туурасы',
      length: 'Узундугу',
      clarify: 'Тактайбыз',
      error:
        'Туурасын жана узундугун 0,01ден 10 000 метрге чейин көрсөтүңүз же «Өлчөмдөрүн азырынча билбейм» дегенди тандаңыз.',
      hello: 'Саламатсыздарбы, ARKA PRO! Ангардын долбоорун талкуулагым келет.',
      purpose: 'Максаты',
      unknown: 'Өлчөмдөр: азырынча аныктала элек.',
      dimensions: 'Өлчөмдөр',
      area: 'Негизинин аянты',
      city: 'Шаар',
      comment: 'Комментарий',
    },
  };
  const c = strings[lang],
    labels = c.labels;
  const formatter = new Intl.NumberFormat(lang === 'ky' ? 'ky-KG' : 'ru-RU', { maximumFractionDigits: 4 });
  const format = (value) => formatter.format(value);
  function drawing(width, length, use, unknown, requestedWidth = width, requestedLength = length) {
    const w = Math.min(330, Math.max(220, 280 * Math.pow(width / 18, 0.25))),
      l = Math.min(320, Math.max(165, 250 * Math.pow(length / 36, 0.25)));
    const p = (x, y, z = 0) => [104 + x * 0.94 + y * 0.59, 365 + x * 0.22 - y * 0.49 - z * 1.2];
    const pt = (a) => a.map((v) => v.toFixed(2)).join(',');
    const line = (a, b, cls = 'sz-edge') => `<path class="${cls}" d="M${pt(a)}L${pt(b)}"/>`;
    const poly = (points, cls, close = false) =>
      `<path class="${cls}" d="M${points.map(pt).join('L')}${close ? 'Z' : ''}"/>`;
    const arc = (y) =>
      Array.from({ length: 49 }, (_, i) => {
        const a = (i / 48) * Math.PI;
        return p((w * (1 - Math.cos(a))) / 2, y, (w / 2) * Math.sin(a));
      });
    const box = (x, y, z, a, b, c) => {
      const q = (xx, yy, zz) => p(x + xx, y + yy, z + zz);
      return (
        poly([q(0, 0, 0), q(a, 0, 0), q(a, b, 0), q(0, b, 0)], 'sz-internal', true) +
        poly([q(0, 0, 0), q(a, 0, 0), q(a, 0, c), q(0, 0, c)], 'sz-internal', true) +
        poly([q(a, 0, 0), q(a, b, 0), q(a, b, c), q(a, 0, c)], 'sz-internal', true) +
        poly([q(0, 0, c), q(a, 0, c), q(a, b, c), q(0, b, c)], 'sz-internal', true)
      );
    };
    let s = poly([p(0, 0), p(w, 0), p(w, l), p(0, l)], 'sz-floor', true);
    for (let i = 1; i < 6; i++) s += line(p((w * i) / 6, 0), p((w * i) / 6, l), 'sz-guideline');
    for (let i = 1; i < 6; i++) s += line(p(0, (l * i) / 6), p(w, (l * i) / 6), 'sz-guideline');
    s += poly(arc(l), 'sz-edge');
    // Program-specific objects sit in the same projected space as the shell.
    if (use === 'warehouse') {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 2; i++) {
          const x = w * (0.19 + i * 0.37),
            y = l * (0.12 + j * 0.26),
            a = w * 0.15,
            b = l * 0.15,
            c = w * 0.12;
          s += box(x, y, 0, a, b, c);
          if (j > 0) s += box(x, y, c, a, b, c);
          s += line(p(x, y, c * 0.35), p(x + a, y, c * 0.35), 'sz-guideline');
          s += line(p(x + a * 0.5, y, 0), p(x + a * 0.5, y, c), 'sz-guideline');
        }
    } else if (use === 'sport') {
      const x1 = w * 0.13,
        x2 = w * 0.87,
        y1 = l * 0.1,
        y2 = l * 0.9;
      s += poly([p(x1, y1), p(x2, y1), p(x2, y2), p(x1, y2)], 'sz-section', true);
      s += line(p(x1, l * 0.5), p(x2, l * 0.5), 'sz-section');
      s += poly(
        Array.from({ length: 49 }, (_, i) =>
          p(
            w * 0.5 + Math.cos((i / 48) * Math.PI * 2) * w * 0.12,
            l * 0.5 + Math.sin((i / 48) * Math.PI * 2) * l * 0.12,
          ),
        ),
        'sz-section',
      );
      [y1, y2].forEach((y) => {
        s += poly(
          [p(w * 0.35, y), p(w * 0.35, y, w * 0.13), p(w * 0.65, y, w * 0.13), p(w * 0.65, y)],
          'sz-internal',
        );
        for (let i = 1; i < 6; i++)
          s += line(
            p(w * (0.35 + (0.3 * i) / 6), y),
            p(w * (0.35 + (0.3 * i) / 6), y, w * 0.13),
            'sz-guideline',
          );
      });
    } else if (use === 'factory') {
      for (let i = 0; i < 3; i++) {
        const x = w * 0.18,
          y = l * (0.15 + i * 0.26);
        s +=
          box(x, y, 0, w * 0.25, l * 0.16, w * 0.14) +
          box(x + w * 0.06, y + l * 0.025, w * 0.14, w * 0.13, l * 0.1, w * 0.16);
        s += line(p(x + w * 0.1, y, w * 0.19), p(x + w * 0.18, y, w * 0.19), 'sz-section');
      }
      s += box(w * 0.65, l * 0.13, 0, w * 0.12, l * 0.7, w * 0.065);
      for (let i = 0; i < 14; i++)
        s += line(
          p(w * 0.65, l * (0.15 + i * 0.045), w * 0.07),
          p(w * 0.77, l * (0.15 + i * 0.045), w * 0.07),
          'sz-edge',
        );
    } else {
      [l * 0.14, l * 0.54].forEach((y) => {
        const x = w * 0.31;
        s +=
          box(x, y, w * 0.07, w * 0.29, l * 0.17, w * 0.095) +
          box(x + w * 0.14, y + l * 0.015, w * 0.165, w * 0.12, l * 0.12, w * 0.15);
        s += poly(
          [
            p(x + w * 0.155, y, w * 0.19),
            p(x + w * 0.245, y, w * 0.19),
            p(x + w * 0.245, y, w * 0.28),
            p(x + w * 0.155, y, w * 0.28),
          ],
          'sz-section',
          true,
        );
        [x + w * 0.05, x + w * 0.25].forEach((xx, i) =>
          [y, y + l * 0.17].forEach((yy) => {
            const r = w * (i ? 0.072 : 0.048);
            s += poly(
              Array.from({ length: 25 }, (_, k) =>
                p(xx + Math.cos((k / 24) * Math.PI * 2) * r, yy, r + Math.sin((k / 24) * Math.PI * 2) * r),
              ),
              'sz-internal',
              true,
            );
          }),
        );
      });
    }
    // Corrugations run across the semicircular section; axial seams reveal volume.
    const front = arc(0),
      back = arc(l);
    s += poly([...front, ...back.slice().reverse()], 'sz-roof', true);
    for (let i = 1; i <= 44; i++) s += poly(arc((l * i) / 44), 'sz-rib');
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI,
        x = (w * (1 - Math.cos(a))) / 2,
        z = (w / 2) * Math.sin(a);
      s += line(p(x, 0, z), p(x, l, z), 'sz-guideline');
    }
    s += poly(front, 'sz-section') + poly(arc(4), 'sz-edge');
    s += line(p(0, 0), p(0, l)) + line(p(w, 0), p(w, l));
    const d1 = p(0, -48),
      d2 = p(w, -48),
      d3 = p(w + 42, 0),
      d4 = p(w + 42, l);
    s +=
      line(p(0, -5), p(0, -65), 'sz-measure') +
      line(p(w, -5), p(w, -65), 'sz-measure') +
      line(d1, d2, 'sz-measure');
    s +=
      line(p(w + 5, 0), p(w + 57, 0), 'sz-measure') +
      line(p(w + 5, l), p(w + 57, l), 'sz-measure') +
      line(d3, d4, 'sz-measure');
    [d1, d2, d3, d4].forEach((a) => (s += line([a[0] - 4, a[1] + 5], [a[0] + 4, a[1] - 5], 'sz-measure')));
    s += `<text class="sz-dim-label" x="${(d1[0] + d2[0]) / 2}" y="${(d1[1] + d2[1]) / 2 + 18}" text-anchor="middle">${unknown ? c.width : format(requestedWidth) + ' м'}</text><text class="sz-dim-label" x="${(d3[0] + d4[0]) / 2 + 12}" y="${(d3[1] + d4[1]) / 2}">${unknown ? c.length : format(requestedLength) + ' м'}</text>`;
    return s;
  }
  document.querySelectorAll('.sz-atelier').forEach((root) => {
    if (root.dataset.szReady) return;
    root.dataset.szReady = 'true';
    const form = root.querySelector('.sz-form'),
      svg = root.querySelector('.sz-svg'),
      dialog = root.querySelector('.sz-dialog'),
      error = root.querySelector('.sz-error');
    let use = Object.hasOwn(labels, root.dataset.szType) ? root.dataset.szType : 'warehouse',
      previous = [15, 30],
      frame = 0;
    const params = new URLSearchParams(window.__ARKA_QUERY__ ?? location.search);
    const query = params.get('type');
    if (Object.hasOwn(labels, query)) use = query;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dim = (value) => {
      const t = value.trim();
      if (!/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(t)) return null;
      const n = Number(t.replace(',', '.'));
      return Number.isFinite(n) && n > 0 && n <= 10000 ? n : null;
    };
    const values = () => [
      dim(form.elements.namedItem('width').value),
      dim(form.elements.namedItem('length').value),
    ];
    if (params.has('w') || params.has('l')) {
      const w = params.get('w'),
        l = params.get('l');
      if (w && l && dim(w) && dim(l) && w.length <= 12 && l.length <= 12) {
        form.elements.namedItem('width').value = w;
        form.elements.namedItem('length').value = l;
      } else {
        form.elements.namedItem('width').value = '';
        form.elements.namedItem('length').value = '';
        form.elements.namedItem('unknown').checked = true;
      }
    }
    if (params.get('unknown') === '1') form.elements.unknown.checked = true;
    // Only hand off a draft on explicit language changes, within the same tab.
    // The address never contains the visitor's free text.
    const language = document.querySelector('a.language');
    const key = 'arka-size-draft';
    const names = ['width', 'length', 'city', 'note'];
    function restoreDraft(state) {
      if (
        !state ||
        state.lang !== lang ||
        Date.now() - state.time > 60000 ||
        !Object.hasOwn(labels, state.type)
      )
        return;
      use = state.type;
      for (const name of names) {
        const input = form.elements.namedItem(name);
        if (typeof state[name] === 'string') input.value = state[name].slice(0, input.maxLength);
      }
      form.elements.unknown.checked = state.unknown === true;
    }
    if (window.__ARKA_OFFLINE__) {
      restoreDraft(parent.arkaDraft);
      parent.arkaDraft = null;
    } else {
      try {
        const draft = sessionStorage.getItem(key);
        sessionStorage.removeItem(key);
        restoreDraft(JSON.parse(draft));
      } catch {
        /* Storage may be blocked by the browser. */
      }
    }
    language.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const state = {
        lang: language.hreflang,
        time: Date.now(),
        type: use,
        unknown: form.elements.unknown.checked,
      };
      for (const name of names) state[name] = form.elements.namedItem(name).value;
      if (window.__ARKA_OFFLINE__) parent.arkaDraft = state;
      else
        try {
          sessionStorage.setItem(key, JSON.stringify(state));
        } catch {}
    });
    const clean = (value) => value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
    function update(animate = true) {
      const [w, l] = values(),
        unknown = form.elements.namedItem('unknown').checked;
      form.elements.namedItem('width').disabled = unknown;
      form.elements.namedItem('length').disabled = unknown;
      root
        .querySelectorAll('.sz-type')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.szUse === use)));
      root
        .querySelectorAll('.sz-preset')
        .forEach((b) => b.setAttribute('aria-pressed', String(!unknown && b.dataset.szSize === `${w},${l}`)));
      root.querySelector('.sz-model-name').textContent = labels[use];
      const output = root.querySelector('.sz-area-value');
      output.textContent = unknown ? c.clarify : w && l ? format(w * l) : '—';
      if (!unknown && w && l) {
        const unit = document.createElement('small');
        unit.textContent = ' м²';
        output.append(unit);
      }
      cancelAnimationFrame(frame);
      const target = [Math.min(80, Math.max(6, w || 15)), Math.min(180, Math.max(10, l || 30))],
        start = previous.slice(),
        begin = performance.now(),
        duration = animate && !reduced.matches && target.some((n, i) => n !== start[i]) ? 380 : 0;
      const tick = (now) => {
        const t = duration ? Math.max(0, Math.min((now - begin) / duration, 1)) : 1,
          e = 1 - Math.pow(1 - t, 3);
        previous = start.map((n, i) => n + (target[i] - n) * e);
        svg.innerHTML = drawing(previous[0], previous[1], use, unknown || !w || !l, w || 15, l || 30);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      error.textContent = '';
      for (const name of ['width', 'length']) form.elements.namedItem(name).removeAttribute('aria-invalid');
      updateLink();
    }
    function updateLink() {
      const [w, l] = values(),
        p = new URLSearchParams({ type: use });
      if (form.elements.unknown.checked) p.set('unknown', '1');
      else if (w && l && ['10,20', '15,30', '20,40'].includes(`${w},${l}`)) {
        p.set('w', w);
        p.set('l', l);
      }
      language.setAttribute('href', language.getAttribute('href').split('?')[0] + '?' + p);
    }
    root.querySelectorAll('.sz-type').forEach((b) =>
      b.addEventListener('click', () => {
        use = b.dataset.szUse;
        update();
      }),
    );

    root.querySelectorAll('.sz-preset').forEach((b) =>
      b.addEventListener('click', () => {
        const [w, l] = b.dataset.szSize.split(',');
        form.elements.namedItem('width').value = w;
        form.elements.namedItem('length').value = l;
        form.elements.namedItem('unknown').checked = false;
        update();
      }),
    );
    form.addEventListener('input', (event) => {
      if (['width', 'length'].includes(event.target.name)) update();
    });
    form.addEventListener('change', (event) => {
      if (event.target.name === 'unknown') update();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const [w, l] = values(),
        unknown = form.elements.namedItem('unknown').checked;
      if (!unknown && (!w || !l)) {
        error.textContent = c.error;
        if (!w) form.elements.namedItem('width').setAttribute('aria-invalid', 'true');
        if (!l) form.elements.namedItem('length').setAttribute('aria-invalid', 'true');
        (!w ? form.elements.namedItem('width') : form.elements.namedItem('length')).focus();
        return;
      }
      const lines = [c.hello, `${c.purpose}: ${labels[use]}.`];
      if (unknown) lines.push(c.unknown);
      else lines.push(`${c.dimensions}: ${format(w)} × ${format(l)} м. ${c.area}: ${format(w * l)} м².`);
      const city = clean(form.elements.namedItem('city').value),
        note = clean(form.elements.namedItem('note').value);
      if (city) lines.push(`${c.city}: ${city}`);
      if (note) lines.push(`${c.comment}: ${note}`);
      const message = lines.join('\n');
      root.querySelector('.sz-draft').textContent = message;
      root.querySelector('.sz-send').href = 'https://wa.me/996503040685?text=' + encodeURIComponent(message);
      dialog.showModal();
    });
    root
      .querySelectorAll('.sz-close,.sz-edit')
      .forEach((b) => b.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        )
          dialog.close();
      }
    });
    form.querySelector('[type=submit]').disabled = false;
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        dialog.close();
        update(false);
      }
    });
    update(false);
  });
})();
