/* PHC v8: the 3-circle offer map (tabs), its timer ring + auto-tour, pointer tilt, phone CTA bar, Mind Map reel loop.
   Works without motion: tabs still switch, nothing auto-advances, the reel is a plain swipe row. */
(function () {
  'use strict';
  var d = document, W = window, root = d.documentElement;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!RM) root.classList.add('v8m');

  /* ---------- offer map tabs ---------- */
  var rings = d.querySelector('.h8-rings');
  if (rings) {
    var tabs = [].slice.call(rings.querySelectorAll('[role=tab]')),
        traces = [rings.querySelector('.h8-tr-t'), rings.querySelector('.h8-tr-l'), rings.querySelector('.h8-tr-r')],
        cur = 0, auto = !RM, t0 = 0, raf = 0, DUR = 6500, visible = true, hold = false;

    function select(i, focus) {
      cur = i;
      rings.setAttribute('data-sel', String(i + 1));
      tabs.forEach(function (t, k) {
        var on = k === i, pn = d.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        pn.hidden = !on;
        pn.classList.toggle('show', on);
        traces[k].classList.toggle('h8-tr-run', on);
        traces[k].style.removeProperty('--tp');
      });
      if (focus) tabs[i].focus();
      t0 = performance.now();
    }
    function stopAuto() { auto = false; rings.classList.remove('timing'); traces.forEach(function (tr) { tr.style.removeProperty('--tp'); }); }

    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { stopAuto(); select(k); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === 'Home') n = -k; if (e.key === 'End') n = tabs.length - 1 - k;
        if (n === undefined) return;
        e.preventDefault(); stopAuto(); select((k + n + tabs.length) % tabs.length, true);
      });
    });
    select(0);

    /* auto-tour: the selected circle's outline fills like a timer, then the next circle takes over.
       Stops for good on any interaction; pauses while hovered, focused inside, or off screen. */
    if (auto) {
      var mapArea = rings.parentNode;
      ['pointerenter', 'focusin'].forEach(function (ev) { mapArea.addEventListener(ev, function () { hold = true; }); });
      ['pointerleave', 'focusout'].forEach(function (ev) { mapArea.addEventListener(ev, function () { hold = false; t0 = performance.now() - (parseFloat(traces[cur].style.getPropertyValue('--tp')) || 0) / 100 * DUR; }); });
      if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(rings);
      setTimeout(function () {
        rings.classList.add('timing'); t0 = performance.now();
        (function tick(now) {
          if (!auto) return;
          if (hold || !visible || d.hidden) { t0 = now - (parseFloat(traces[cur].style.getPropertyValue('--tp')) || 0) / 100 * DUR; }
          else {
            var p = Math.min(1, (now - t0) / DUR);
            traces[cur].style.setProperty('--tp', (p * 100).toFixed(2));
            if (p >= 1) select((cur + 1) % tabs.length);
          }
          raf = requestAnimationFrame(tick);
        })(performance.now());
      }, 2400);
    }

    /* pointer tilt (fine pointers only) */
    if (!RM && W.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var svg = rings.querySelector('.h8-svg');
      rings.addEventListener('pointermove', function (e) {
        var r = rings.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        svg.style.transform = 'rotateY(' + (x * 14).toFixed(2) + 'deg) rotateX(' + (-y * 14).toFixed(2) + 'deg)';
      });
      rings.addEventListener('pointerleave', function () { svg.style.transform = ''; });
    }
  }

  /* ---------- phone CTA bar: shows once the hero is behind you ---------- */
  var bar = d.getElementById('ctaBar'), hero = d.querySelector('.hero8, .h11');
  if (bar && hero) {
    var onS = function () { bar.classList.toggle('on', W.scrollY > hero.offsetTop + hero.offsetHeight - innerHeight * 0.4); };
    onS(); addEventListener('scroll', onS, { passive: true });
  }

  /* ---------- Mind Map reel: duplicate the row once so the CSS loop is seamless ---------- */
  var row = d.querySelector('.mm8-row');
  if (row && !RM) {
    [].slice.call(row.children).forEach(function (li) {
      var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      var a = c.querySelector('a'); if (a) a.tabIndex = -1;
      row.appendChild(c);
    });
  }
})();
