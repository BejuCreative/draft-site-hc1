/* PHC v7 motion layer (Simas 12-19 "crazy animations"). Runs on every page after site.js.
   Reduced motion or no IntersectionObserver: only the progress line runs, everything stays static and readable.
   One passive scroll listener + one rAF loop; transform/opacity/clip-path only. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = W.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- progress line (always) ---------- */
  var prog = d.createElement('div'); prog.className = 'v7-prog'; prog.setAttribute('aria-hidden', 'true'); d.body.appendChild(prog);
  if (RM || !('IntersectionObserver' in W)) {
    var pOnly = function () { var m = d.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (m > 0 ? scrollY / m : 0) + ')'; };
    pOnly(); addEventListener('scroll', pOnly, { passive: true });
    return;
  }
  root.classList.add('v7m');

  /* ---------- aurora blobs ---------- */
  function aurora(host) { if (!host) return; var a = d.createElement('div'); a.className = 'v7-aur'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = '<i></i><i></i><i></i>'; host.insertBefore(a, host.firstChild); }
  aurora(d.querySelector('.st-stage')); aurora(d.querySelector('.final6')); aurora(d.querySelector('.ph')); aurora(d.querySelector('.paths6')); aurora(d.querySelector('.sanct6'));

  /* ---------- split text: walk text nodes so <em>, <sup>, <strong> survive ---------- */
  function splitWords(el, chars) {
    var i = 0, walker = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      if (t.parentNode.closest && t.parentNode.closest('sup')) return;
      var parts = t.nodeValue.split(/(\s+)/), frag = d.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
        if (chars) {
          var wd = d.createElement('span'); wd.className = 'wd';
          Array.from(p).forEach(function (c) { var s = d.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = c; wd.appendChild(s); });
          frag.appendChild(wd);
        } else {
          var w = d.createElement('span'), wi = d.createElement('span'); w.className = 'w'; wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.textContent = p; w.appendChild(wi); frag.appendChild(w);
        }
      });
      t.parentNode.replaceChild(frag, t);
    });
  }
  var h1 = d.querySelector('.story h1'); if (h1) splitWords(h1, true);

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { var t = e.target; t.classList.add('in'); io.unobserve(t); if (t._onIn) t._onIn(); if (t.hasAttribute('data-rv')) setTimeout(function () { t.removeAttribute('data-rv'); }, 1400 + 90 * (parseFloat(t.style.getPropertyValue('--d')) || 0)); } });
  }, { rootMargin: '0px 0px -10% 0px' });

  $$('main h2, .ph h1, .final6-sub, .sanct6-line').forEach(function (h) {
    if (h.closest('.story') || h.closest('.c11-open') || h.id === 'bookTitle' || h.classList.contains('mo-wh__text') || h.classList.contains('eyebrow')) return;
    splitWords(h, false); io.observe(h);
  });

  /* ---------- blocks + images ---------- */
  var groups = [
    ['.eyebrow:not(h2), .lede6, .lede, .price6, .flow6 li, .know6, .facts6 li, .clue6-chips li, .clue6-msg, .soon, .lead-box, .pq6-by, .alex-copy .body, .svc-item, .also > *, .mm-panel, .way6-head', 'rv'],
    ['.offer6-photo, .way6-img, .book-art, .alex-frame, .sanct-slot', 'img']
  ];
  groups.forEach(function (g) {
    var seen = new Map();
    $$(g[0]).forEach(function (el) {
      if (el.closest('.story') || el.closest('.hdr') || el.classList.contains('rv')) return;
      var p = el.parentNode, k = seen.get(p) || 0; seen.set(p, k + 1);
      el.setAttribute(g[1] === 'rv' ? 'data-rv' : 'data-img', ''); el.style.setProperty('--d', k);
      io.observe(el);
    });
  });
  $$('.ways6 > li').forEach(function (el, k) { el.setAttribute('data-rv', ''); el.style.setProperty('--d', k * 1.5); io.observe(el); });
  $$('main .actions, .booklet6, .clue6-box').forEach(function (el) { if (el.closest('.story')) return; el.setAttribute('data-rv', ''); el.style.setProperty('--d', 2); io.observe(el); });

  /* ---------- count-ups on the facts ---------- */
  $$('.facts6 b').forEach(function (b) {
    var n = parseInt(b.textContent, 10), suf = b.textContent.replace(/^\d+/, ''); if (!n) return;
    var li = b.closest('li'), done = false;
    li._onIn = function () {
      if (done) return; done = true; var t0 = performance.now();
      (function step(t) { var x = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - x, 4); b.textContent = Math.round(n * e) + (x < 1 ? '' : suf); if (x < 1) requestAnimationFrame(step); })(t0);
    };
  });

  /* ---------- press belt: duplicate logos for a seamless loop ---------- */
  var logos = d.querySelector('.press6-logos');
  if (logos) {
    var belt = d.createElement('div'); belt.className = 'v7-belt'; logos.parentNode.insertBefore(belt, logos); belt.appendChild(logos);
    $$('li', logos).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('img', c).forEach(function (im) { im.alt = ''; }); logos.appendChild(c); });
  }

  /* ---------- giant marquee after the press band (her trademark lines) ---------- */
  var press = d.querySelector('.press6'), rows = [];
  if (press) {
    var m = d.createElement('section'); m.className = 'v7-marq'; m.setAttribute('aria-hidden', 'true');
    var a = '<span>Decode your past <em>&hellip;</em> Recode your future<b></b></span><span>Be The Cause<b></b></span>',
        b2 = '<span>Encode<b></b></span><span><em>Decode</em><b></b></span><span>Recode<b></b></span><span>Heal at the cause<b></b></span>';
    m.innerHTML = '<div class="v7-row">' + a + a + a + a + '</div><div class="v7-row o">' + b2 + b2 + b2 + b2 + '</div>';
    press.parentNode.insertBefore(m, press.nextSibling);
    rows = $$('.v7-row', m).map(function (el, i) { return { el: el, x: i ? -0.25 : 0, dir: i ? 1 : -1 }; });
  }

  /* ---------- parallax targets ---------- */
  var par = [];
  function addPar(sel, f, rot) { $$(sel).forEach(function (el) { el.setAttribute('data-par', ''); par.push({ el: el, f: f, rot: rot || 0 }); }); }
  addPar('.book-art img', -0.08); addPar('.sanct-slot.s1', -0.1); addPar('.sanct-slot.s2', 0.08); addPar('.sanct-slot.s3', -0.05); addPar('.sanct-slot.s4', 0.12);
  addPar('.pq6-orbs', 0.15, 0.25); addPar('.final6-logo', 0.1, 0.35); addPar('.mission-orbs', 0.06, -0.2);
  var finalH = d.querySelector('.final6 h2'), finalS = d.querySelector('.final6');

  /* ---------- scroll loop ---------- */
  var lastY = scrollY, vel = 0, ticking = false, marqOn = false, raf = 0;
  if (rows.length) new IntersectionObserver(function (es) { marqOn = es[0].isIntersecting; if (marqOn) kick(); }).observe(d.querySelector('.v7-marq'));
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    var y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
    vel += ((y - lastY) - vel) * 0.2; lastY = y;
    prog.style.transform = 'scaleX(' + (max > 0 ? (y / max).toFixed(4) : 0) + ')';
    for (var i = 0; i < par.length; i++) {
      var p = par[i], r = p.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      var c = (r.top + r.height / 2 - vh / 2);
      p.el.style.transform = 'translate3d(0,' + (c * p.f).toFixed(1) + 'px,0)' + (p.rot ? ' rotate(' + (c * p.rot * 0.1).toFixed(2) + 'deg)' : '');
    }
    if (finalH && finalS) { var fr = finalS.getBoundingClientRect(); var pp = Math.max(0, Math.min(1, 1 - (fr.top - vh * 0.15) / (vh * 0.75))); finalH.style.setProperty('--p', pp.toFixed(3)); }
    if (marqOn) {
      var boost = Math.max(-40, Math.min(40, vel));
      rows.forEach(function (rw) {
        rw.x += rw.dir * (0.035 + Math.abs(boost) * 0.012) / 100 * (boost < 0 ? -1 : 1);
        if (rw.x <= -0.5) rw.x += 0.5; if (rw.x > 0) rw.x -= 0.5;
        rw.el.style.transform = 'translate3d(' + (rw.x * 100).toFixed(3) + '%,0,0) skewX(' + (-boost * 0.25).toFixed(2) + 'deg)';
      });
      raf = requestAnimationFrame(frame);
    } else if (Math.abs(vel) > 0.5) raf = requestAnimationFrame(frame);
  }
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();

  if (!FINE) return;

  /* ---------- custom cursor ---------- */
  var cur = d.createElement('div'), ring = d.createElement('div');
  cur.className = 'v7-cur hide'; ring.className = 'v7-ring hide'; cur.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
  d.body.appendChild(cur); d.body.appendChild(ring);
  var mx = -100, my = -100, rx = -100, ry = -100, cRaf = 0;
  function cFrame() { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; cur.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)'; ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)'; cRaf = (Math.abs(mx - rx) + Math.abs(my - ry) > 0.3) ? requestAnimationFrame(cFrame) : 0; }
  addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; cur.classList.remove('hide'); ring.classList.remove('hide'); if (!cRaf) cRaf = requestAnimationFrame(cFrame); }, { passive: true });
  d.addEventListener('pointerleave', function () { cur.classList.add('hide'); ring.classList.add('hide'); });
  d.addEventListener('pointerover', function (e) { ring.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,.way6,input,label'))); });

  /* ---------- hero logo leans toward the pointer ---------- */
  var heroSvg = d.querySelector('.st-cam svg'), storyEl = d.querySelector('.story');
  if (heroSvg && storyEl) storyEl.addEventListener('pointermove', function (e) {
    if (scrollY > innerHeight * 0.6) { heroSvg.style.transform = ''; return; }
    var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    heroSvg.style.transform = 'perspective(800px) rotateY(' + (x * 18).toFixed(2) + 'deg) rotateX(' + (-y * 14).toFixed(2) + 'deg) translate(' + (x * 24).toFixed(1) + 'px,' + (y * 18).toFixed(1) + 'px)';
  });

  /* ---------- magnetic buttons ---------- */
  $$('.btn, .nav-cta').forEach(function (b) {
    b.classList.add('mag');
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; b.style.transform = 'translate(' + (x * 0.22).toFixed(1) + 'px,' + (y * 0.35).toFixed(1) + 'px)'; });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* ---------- 3D tilt cards ---------- */
  $$('.way6, .clue6-box, .booklet6').forEach(function (c) {
    var amt = c.classList.contains('way6') ? 9 : 4;
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.classList.add('tilt');
      c.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * amt).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * amt).toFixed(2) + 'deg) translateZ(0)';
      c.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    c.addEventListener('pointerleave', function () { c.classList.remove('tilt'); c.style.transform = ''; });
  });
})();
