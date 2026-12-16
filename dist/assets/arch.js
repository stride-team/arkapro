/* ARKA PRO — an architectural study, drawn in three dimensions. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (n, a, b) {
    return Math.max(a, Math.min(b, n));
  };
  var smooth = function (n) {
    n = clamp(n, 0, 1);
    return n * n * (3 - 2 * n);
  };

  function Arch(canvas) {
    if (canvas.__arkaArch) return;
    canvas.__arkaArch = true;
    var wrap = canvas.closest('[data-arch-wrap]') || canvas.parentElement;
    var ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    var width = 0,
      height = 0,
      dpr = 1,
      visible = true,
      raf = 0;
    var previous = 0,
      elapsed = 0,
      yaw = 0.57,
      pitch = 0.24;
    var paused = reduce.matches;
    var velocity = 0,
      dragging = false,
      lastX = 0,
      lastY = 0;
    var phase = 0,
      cut = 0,
      tall = 0,
      intro = reduce.matches ? 1 : 0;
    var dirty = true,
      fit = 1,
      centerX = 0,
      centerY = 0;
    var radius = 1.56,
      length = 4.55,
      eye = 11;
    var buttons = wrap.querySelectorAll('[data-phase]');
    canvas.style.touchAction = 'pan-y';

    function project(x, y, z, raw) {
      var cy = Math.cos(yaw),
        sy = Math.sin(yaw);
      var cp = Math.cos(pitch),
        sp = Math.sin(pitch);
      var xx = x * cy + z * sy;
      var zz = z * cy - x * sy;
      var yy = y - 0.92;
      var depth = zz * cp + yy * sp;
      var perspective = eye / (eye + depth);
      var point = { x: xx * perspective, y: (-yy * cp + zz * sp) * perspective, z: depth };
      if (!raw) {
        point.x = centerX + point.x * fit;
        point.y = centerY + point.y * fit;
      }
      return point;
    }
    function roof(t, z) {
      return [Math.cos(t) * radius, Math.sin(t) * radius + tall * 0.48, z];
    }
    function path(points, stroke, alpha, lineWidth, fill, closed) {
      if (!points.length) return;
      ctx.beginPath();
      points.forEach(function (v, i) {
        var p = project(v[0], v[1], v[2]);
        if (i) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      });
      if (closed) ctx.closePath();
      ctx.globalAlpha = alpha;
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth || 0.65;
        ctx.stroke();
      }
    }
    function line(a, b, color, alpha, lw) {
      path([a, b], color, alpha, lw);
    }
    function arch(z, alpha, color, lw, from, to) {
      var points = [],
        start = from || 0,
        end = to == null ? Math.PI : to;
      for (var j = 0; j <= 64; j++) points.push(roof(start + ((end - start) * j) / 64, z));
      path(points, color, alpha, lw);
      if (tall > 0.001) {
        line([radius, 0, z], roof(0, z), color, alpha, lw);
        line([-radius, 0, z], roof(Math.PI, z), color, alpha, lw);
      }
    }
    function pallet(x, z) {
      var w = 0.46,
        l = 0.63,
        h = 0.33,
        y = 0.065;
      var a = [x - w / 2, y, z - l / 2],
        b = [x + w / 2, y, z - l / 2];
      var c = [x + w / 2, y, z + l / 2],
        d = [x - w / 2, y, z + l / 2];
      var A = [a[0], h, a[2]],
        B = [b[0], h, b[2]],
        C = [c[0], h, c[2]],
        D = [d[0], h, d[2]];
      path([A, B, C, D], '#b9c9d5', 0.25 * cut, 0.6, '#294052', true);
      path([a, b, B, A], '#d0d9dc', 0.32 * cut, 0.6, '#233548', true);
      path([b, c, C, B], '#d0d9dc', 0.23 * cut, 0.6, '#182b3b', true);
      for (var i = 1; i < 4; i++) {
        var z2 = z - l / 2 + (i * l) / 4;
        line([x - w / 2, h + 0.003, z2], [x + w / 2, h + 0.003, z2], '#d5dedf', 0.27 * cut, 0.55);
      }
      line([x, y, z - l / 2], [x, h, z - l / 2], '#ff642f', 0.4 * cut, 0.8);
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      if (!width || !height) return;
      var minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (var z = -length / 2; z <= length / 2 + 0.01; z += length) {
        for (var t = 0; t <= Math.PI + 0.01; t += Math.PI / 24) {
          var r = project(Math.cos(t) * radius, Math.sin(t) * radius + 0.48, z, true);
          minX = Math.min(minX, r.x);
          maxX = Math.max(maxX, r.x);
          minY = Math.min(minY, r.y);
          maxY = Math.max(maxY, r.y);
        }
        [-radius, radius].forEach(function (x) {
          var p = project(x, 0, z, true);
          minY = Math.min(minY, p.y);
          maxY = Math.max(maxY, p.y);
        });
      }
      fit = Math.min((width * 0.85) / (maxX - minX), (height * 0.71) / (maxY - minY));
      centerX = width / 2 - ((minX + maxX) * fit) / 2;
      centerY = height * 0.46 - ((minY + maxY) * fit) / 2;
      var front = -length / 2,
        end = front + length * smooth(intro);
      var silver = '#d7e0df',
        ivory = '#f5f0e4';

      // The site grid fades toward its perimeter, leaving the structure weightless.
      for (var n = -8; n <= 8; n++) {
        var offset = n * 0.42;
        var fade = 0.065 * (1 - Math.abs(n) / 10);
        line([-3.25, -0.035, offset], [3.25, -0.035, offset], silver, fade, 0.6);
        line([offset, -0.035, -3.25], [offset, -0.035, 3.25], silver, fade, 0.6);
      }
      path(
        [
          [-radius, 0, front],
          [radius, 0, front],
          [radius, 0, end],
          [-radius, 0, end],
        ],
        silver,
        0.055,
        0.6,
        '#b6c9cb',
        true,
      );

      // Interior stock stays aligned to the building's longitudinal bays.
      if (cut > 0.005) {
        [1.36, 0.35, -0.66].forEach(function (zv) {
          pallet(-0.76, zv);
          pallet(0.68, zv);
        });
      }

      // Sort translucent skin strips in camera space. Corrugations follow every rib.
      var panels = [],
        ribs = 33,
        segments = 34;
      for (var k = 0; k < segments; k++) {
        var t1 = (Math.PI * k) / segments,
          t2 = (Math.PI * (k + 1)) / segments;
        var mid = (t1 + t2) / 2;
        var opening = smooth((1.92 - mid) / 0.28) * cut;
        var opacity = 1 - opening;
        var p1 = roof(t1, front),
          p2 = roof(t2, front),
          p3 = roof(t2, end),
          p4 = roof(t1, end);
        panels.push({
          pts: [p1, p2, p3, p4],
          depth: project(Math.cos(mid) * radius, Math.sin(mid) * radius, 0, true).z,
          alpha: opacity * (0.019 + Math.sin(mid) * 0.034),
        });
      }
      panels.sort(function (a, b) {
        return b.depth - a.depth;
      });
      panels.forEach(function (panel) {
        path(panel.pts, null, panel.alpha, 0, '#e8ece1', true);
      });

      for (var j = ribs; j >= 0; j--) {
        var zj = front + (j * length) / ribs;
        if (zj > end + 0.001) continue;
        var ribAlpha = j % 4 === 0 ? 0.31 : 0.135;
        var from = cut * 1.82;
        arch(zj, ribAlpha, silver, j % 4 === 0 ? 0.82 : 0.55, from, Math.PI);
        if (cut > 0.001) arch(zj, ribAlpha * (1 - cut), silver, 0.6, 0, from);
      }
      for (var q = 0; q <= 10; q++) {
        var theta = (Math.PI * q) / 10;
        var remain = 1 - cut * smooth((1.92 - theta) / 0.28);
        line(
          roof(theta, front),
          roof(theta, end),
          silver,
          (q === 5 ? 0.36 : 0.13) * remain,
          q === 5 ? 0.85 : 0.55,
        );
      }
      [-radius, radius].forEach(function (x) {
        line([x, 0, front], [x, 0, end], ivory, 0.36, 0.75);
        if (tall > 0.01) line([x, tall * 0.48, front], [x, tall * 0.48, end], ivory, 0.29 * tall, 0.65);
      });
      if (intro > 0.005) arch(end, 0.5, silver, 1.0, cut * 1.82, Math.PI);

      // Facade becomes an enclosed end wall with two precisely framed doors.
      if (tall > 0.005) {
        var facade = [
          [-radius, 0, front],
          [radius, 0, front],
        ];
        for (var a = 0; a <= 48; a++) facade.push(roof((a * Math.PI) / 48, front));
        path(facade, null, 0.09 * tall, 0, ivory, true);
        for (var seam = -1.4; seam <= 1.41; seam += 0.14) {
          var top = Math.sqrt(radius * radius - seam * seam) + tall * 0.48;
          line([seam, 0, front - 0.002], [seam, top, front - 0.002], silver, 0.14 * tall, 0.5);
        }
        [-0.64, 0.64].forEach(function (x) {
          var w = 0.53,
            h = 1.37;
          path(
            [
              [x - w, 0.01, front - 0.015],
              [x + w, 0.01, front - 0.015],
              [x + w, h, front - 0.015],
              [x - w, h, front - 0.015],
            ],
            ivory,
            0.67 * tall,
            0.85,
            '#0b1726',
            true,
          );
          for (var slat = 1; slat < 9; slat++)
            line(
              [x - w, (slat * h) / 9, front - 0.02],
              [x + w, (slat * h) / 9, front - 0.02],
              silver,
              0.16 * tall,
              0.5,
            );
          line([x - 0.09, 0.2, front - 0.025], [x + 0.09, 0.2, front - 0.025], '#ff642f', 0.85 * tall, 1.3);
        });
      }

      // A warm section line is the only saturated element in the drawing.
      if (intro > 0.001) {
        ctx.save();
        ctx.shadowColor = '#ff642f';
        ctx.shadowBlur = 7;
        arch(front - 0.018, 0.95, '#ff642f', 1.7);
        ctx.restore();
        line([-radius, 0, front], [radius, 0, front], '#ff642f', 0.4, 0.75);
      }
      if (cut > 0.005) {
        line(roof(1.82, front), roof(1.82, end), '#ff642f', cut * 0.72, 0.95);
      }

      // Unlabelled dimension witnesses and drafting crosses.
      var dimZ = front - 0.46;
      line([-radius, 0, dimZ], [radius, 0, dimZ], silver, 0.24, 0.65);
      [-radius, radius].forEach(function (x) {
        line([x, 0, front - 0.12], [x, 0, dimZ - 0.1], silver, 0.2, 0.55);
        line([x - 0.07, 0, dimZ - 0.07], [x + 0.07, 0, dimZ + 0.07], ivory, 0.5, 0.7);
      });
      var dimX = -radius - 0.4;
      line([dimX, 0, front], [dimX, 0, length / 2], silver, 0.22, 0.6);
      [front, length / 2].forEach(function (zz) {
        line([-radius - 0.1, 0, zz], [dimX - 0.12, 0, zz], silver, 0.22, 0.6);
        line([dimX - 0.065, 0, zz - 0.065], [dimX + 0.065, 0, zz + 0.065], ivory, 0.46, 0.65);
      });
      ctx.globalAlpha = 1;
    }

    function wake() {
      dirty = true;
      if (!raf && visible && width > 0 && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function frame(now) {
      raf = 0;
      if (!visible || !width || document.hidden) {
        previous = 0;
        return;
      }
      var dt = previous ? Math.min((now - previous) / 1000, 0.08) : 1 / 30;
      if (previous && now - previous < 1000 / 30 - 1) {
        raf = requestAnimationFrame(frame);
        return;
      }
      previous = now;
      var moving =
        Math.abs(cut - (phase === 1 ? 1 : 0)) > 0.001 || Math.abs(tall - (phase === 2 ? 1 : 0)) > 0.001;
      if (reduce.matches) {
        intro = 1;
        cut = phase === 1 ? 1 : 0;
        tall = phase === 2 ? 1 : 0;
      } else {
        intro = Math.min(1, intro + dt / 2.2);
        var ease = 1 - Math.exp(-dt * 4.5);
        cut += ((phase === 1 ? 1 : 0) - cut) * ease;
        tall += ((phase === 2 ? 1 : 0) - tall) * ease;
        if (!dragging && !paused) {
          elapsed += dt;
          yaw += velocity * dt;
          velocity *= Math.exp(-dt * 4.2);
          yaw += Math.cos(elapsed * 0.34) * dt * 0.078;
        }
      }
      if (dirty || !reduce.matches || moving || dragging) draw();
      dirty = false;
      if ((!reduce.matches && (!paused || intro < 1)) || moving || dragging)
        raf = requestAnimationFrame(frame);
      else previous = 0;
    }
    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      previous = 0;
      wake();
    }

    var toggle = wrap.querySelector('[data-rotate]');
    function setPause(value) {
      paused = value;
      velocity = 0;
      if (paused) intro = 1;
      toggle.setAttribute('aria-pressed', String(!paused));
      wake();
    }
    if (toggle) {
      setPause(paused);
      toggle.hidden = reduce.matches;
      toggle.addEventListener('click', function () {
        setPause(!paused);
      });
      reduce.addEventListener('change', function () {
        toggle.hidden = reduce.matches;
        setPause(reduce.matches);
      });
      wrap.querySelectorAll('[data-turn]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          yaw += Number(btn.dataset.turn) * 0.18;
          setPause(true);
        });
      });
      canvas.addEventListener('keydown', function (evt) {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(evt.key)) return;
        evt.preventDefault();
        if (evt.key === 'ArrowLeft' || evt.key === 'ArrowRight')
          yaw += (evt.key === 'ArrowLeft' ? -1 : 1) * 0.12;
        else pitch = clamp(pitch + (evt.key === 'ArrowDown' ? -0.04 : 0.04), 0.08, 0.48);
        setPause(true);
      });
    }
    function choose(value) {
      phase = clamp(parseInt(value, 10) || 0, 0, 2);
      wrap.setAttribute('data-current', String(phase));
      buttons.forEach(function (button) {
        var selected = Number(button.getAttribute('data-phase')) === phase;
        button.setAttribute('aria-pressed', String(selected));
      });
      wake();
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        choose(button.getAttribute('data-phase'));
      });
    });
    canvas.addEventListener('pointerdown', function (event) {
      if (event.button !== 0) return;
      setPause(true);
      dragging = true;
      velocity = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = 'grabbing';
      wake();
    });
    canvas.addEventListener('pointermove', function (event) {
      if (!dragging) return;
      var dx = event.clientX - lastX,
        dy = event.clientY - lastY;
      yaw += dx * 0.006;
      pitch = clamp(pitch + dy * 0.003, 0.08, 0.48);
      velocity = clamp(dx * 0.12, -1.8, 1.8);
      lastX = event.clientX;
      lastY = event.clientY;
      wake();
    });
    function release() {
      dragging = false;
      canvas.style.cursor = 'grab';
      wake();
    }
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', function () {
      velocity = 0;
      release();
    });
    canvas.addEventListener('lostpointercapture', release);
    canvas.style.cursor = 'grab';
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize', resize, { passive: true });
    if ('IntersectionObserver' in window)
      new IntersectionObserver(
        function (entries) {
          visible = entries[0].isIntersecting;
          if (visible) {
            previous = 0;
            wake();
          } else if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
            previous = 0;
          }
        },
        { rootMargin: '80px' },
      ).observe(canvas);
    document.addEventListener('visibilitychange', function () {
      previous = 0;
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    });
    if (reduce.addEventListener) reduce.addEventListener('change', wake);
    choose(wrap.getAttribute('data-current') || 0);
    resize();
  }
  function init() {
    document.querySelectorAll('canvas[data-arch]').forEach(Arch);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
