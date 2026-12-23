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
      endWallOpacity = 0,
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
        sp = -Math.sin(pitch);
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
      return [Math.cos(t) * radius, Math.sin(t) * radius, z];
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
    }
    function drawShell(front, end, startAngle) {
      var strips = [],
        segments = 40,
        panels = 34;
      for (var k = 0; k < segments; k++) {
        var t1 = startAngle + ((Math.PI - startAngle) * k) / segments;
        var t2 = startAngle + ((Math.PI - startAngle) * (k + 1)) / segments;
        var mid = (t1 + t2) / 2;
        var surface = roof(mid, (front + end) / 2);
        var light = Math.max(0, Math.cos(mid - 1.08));
        var tone = Math.round(38 + 68 * light);
        strips.push({
          start: t1,
          end: t2,
          color: 'rgb(' + tone + ',' + (tone + 15) + ',' + (tone + 24) + ')',
          depth: project(surface[0], surface[1], surface[2], true).z,
        });
      }
      strips.sort(function (a, b) {
        return b.depth - a.depth;
      });
      strips.forEach(function (strip) {
        var a = strip.start,
          b = strip.end;
        path([roof(a, front), roof(b, front), roof(b, end), roof(a, end)], strip.color, 1, 0.8, strip.color, true);

        // Panel seams follow the steel surface and end at the cut.
        ctx.beginPath();
        for (var j = 1; j < panels; j++) {
          var seam = front + (j * length) / panels;
          if (seam >= end) break;
          var start = project(Math.cos(a) * radius, Math.sin(a) * radius, seam);
          var finish = project(Math.cos(b) * radius, Math.sin(b) * radius, seam);
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(finish.x, finish.y);
        }
        ctx.strokeStyle = '#d3e1e4';
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      });
    }
    function drawEndWall(front, silver) {
      var face = [];
      for (var i = 0; i <= 64; i++) face.push(roof((i * Math.PI) / 64, front));
      path(face, null, endWallOpacity, 0, '#253640', true);
      for (var x = -1.43; x <= 1.43; x += 0.07) {
        var top = Math.sqrt(radius * radius - x * x);
        line([x, 0, front - 0.002], [x, top, front - 0.002], silver, 0.13 * endWallOpacity, 0.6);
      }

      var halfWidth = 0.74,
        doorHeight = 1.16,
        doorDepth = front - 0.012;
      path(
        [
          [-halfWidth, 0.012, doorDepth],
          [halfWidth, 0.012, doorDepth],
          [halfWidth, doorHeight, doorDepth],
          [-halfWidth, doorHeight, doorDepth],
        ],
        '#de784f',
        endWallOpacity,
        0.9,
        '#8d472f',
        true,
      );
      for (var slat = -0.68; slat < halfWidth; slat += 0.085) {
        line([slat, 0.02, doorDepth], [slat, doorHeight - 0.01, doorDepth], '#ffd4aa', 0.25 * endWallOpacity, 0.55);
      }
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
          var r = project(Math.cos(t) * radius, Math.sin(t) * radius, z, true);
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
      var silver = '#d7e0df';

      // Keep the ground grid and dimension marks behind the shell.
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

      var dimZ = front - 0.46,
        dimX = -radius - 0.4,
        ivory = '#f5f0e4';
      line([-radius, 0, dimZ], [radius, 0, dimZ], silver, 0.24, 0.65);
      [-radius, radius].forEach(function (x) {
        line([x, 0, front - 0.12], [x, 0, dimZ - 0.1], silver, 0.2, 0.55);
        line([x - 0.07, 0, dimZ - 0.07], [x + 0.07, 0, dimZ + 0.07], ivory, 0.5, 0.7);
      });
      line([dimX, 0, front], [dimX, 0, length / 2], silver, 0.22, 0.6);
      [front, length / 2].forEach(function (zz) {
        line([-radius - 0.1, 0, zz], [dimX - 0.12, 0, zz], silver, 0.22, 0.6);
        line([dimX - 0.065, 0, zz - 0.065], [dimX + 0.065, 0, zz + 0.065], ivory, 0.46, 0.65);
      });

      var sectionAngle = cut * 1.82;
      if (intro > 0.001) {
        var facingFront = Math.cos(yaw) >= 0;
        if (endWallOpacity > 0.005 && !facingFront) drawEndWall(front, silver);
        drawShell(front, end, sectionAngle);

        if (facingFront) {
          if (endWallOpacity > 0.005) drawEndWall(front, silver);
          arch(front, 0.88, '#ff642f', 1.65, sectionAngle, Math.PI);
        } else {
          arch(end, 0.42, silver, 0.85, sectionAngle, Math.PI);
        }
        if (cut > 0.005) line(roof(sectionAngle, front), roof(sectionAngle, end), '#ff642f', 0.7 * cut, 1);
      }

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
        Math.abs(cut - (phase === 1 ? 1 : 0)) > 0.001 || Math.abs(endWallOpacity - (phase === 2 ? 1 : 0)) > 0.001;
      if (reduce.matches) {
        intro = 1;
        cut = phase === 1 ? 1 : 0;
        endWallOpacity = phase === 2 ? 1 : 0;
      } else {
        intro = Math.min(1, intro + dt / 2.2);
        var ease = 1 - Math.exp(-dt * 4.5);
        cut += ((phase === 1 ? 1 : 0) - cut) * ease;
        endWallOpacity += ((phase === 2 ? 1 : 0) - endWallOpacity) * ease;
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
