/* Healing Childhood Wounds v4 — BEJÚ draft, multi-page. No network calls: every form is a placeholder until it is wired. */
(function () {
  'use strict';

  /* ---- config ---- */
  var SHOW_PHONE = false;              // Judy's call: keep the phone off until she says so
  var PUBLIC_PHONE = '310-651-7644';   // the only public number

  var d = document, root = d.documentElement;
  var ROOT = root.getAttribute('data-root') || '';   // '' on the home page, '../' on sub-pages
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  var mobile = window.innerWidth < 760;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function onScreen(el, cb, margin) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { cb(es[0].isIntersecting); }, { rootMargin: margin || '0px' }).observe(el);
  }
  /* a canvas loop that only runs while its element is on screen */
  function loop(el, draw) {
    var on = false, raf = 0;
    function tick(t) { draw(t); if (on) raf = requestAnimationFrame(tick); }
    onScreen(el, function (v) {
      if (v && !on) { on = true; raf = requestAnimationFrame(tick); }
      else if (!v) { on = false; cancelAnimationFrame(raf); }
    }, '100px');
  }
  function fit(cv) {
    var r = cv.getBoundingClientRect();
    cv.width = Math.max(1, Math.round(r.width * DPR)); cv.height = Math.max(1, Math.round(r.height * DPR));
    var c = cv.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { c: c, w: r.width, h: r.height };
  }

  /* ---- phone flag ---- */
  if (SHOW_PHONE) {
    $$('[data-phone]').forEach(function (el) {
      el.hidden = false;
      var a = el.tagName === 'A' ? el : $('a', el);
      if (a) { a.href = 'tel:+1' + PUBLIC_PHONE.replace(/\D/g, ''); a.textContent = 'Call ' + PUBLIC_PHONE; }
    });
  }

  /* ---- header, nav, progress ---- */
  var header = $('#siteHeader'), bar = $('.progress i');
  function setHH() { root.style.setProperty('--hh', header.offsetHeight + 'px'); }
  setHH(); window.addEventListener('resize', setHH);
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    root.classList.toggle('is-scrolled', y > 40);
    if (bar) bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    bigiUpdate(); mmUpdate();
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  var toggle = $('#navToggle');
  toggle.addEventListener('click', function () {
    var open = root.classList.toggle('nav-open'); toggle.setAttribute('aria-expanded', open); setHH();
  });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { root.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); }); });

  /* ---- reveal ---- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else $$('.rv').forEach(function (el) { el.classList.add('in'); });

  /* ---- typewriter: "duk duk duk" ---- */
  function typeSeq(els, speed, done) {
    if (reduce) { els.forEach(function (el) { el.innerHTML = el.getAttribute('data-tw') + (el.getAttribute('data-tw-sup') ? '<sup>' + el.getAttribute('data-tw-sup') + '</sup>' : ''); }); if (done) done(); return; }
    var i = 0;
    (function next() {
      if (i >= els.length) { if (done) done(); return; }
      var el = els[i++], txt = el.getAttribute('data-tw'), sup = el.getAttribute('data-tw-sup'), n = 0;
      (function step() {
        n++; el.textContent = txt.slice(0, n);
        if (n < txt.length) setTimeout(step, speed + (txt[n - 1] === ' ' ? speed * .6 : Math.random() * speed * .5));
        else { if (sup) el.insertAdjacentHTML('beforeend', '<sup>' + sup + '</sup>'); setTimeout(next, speed * 6); }
      })();
    })();
  }
  setTimeout(function () { typeSeq($$('.hero-tw .tw'), 62); }, 350);
  var dnaH = $('.dna-tw'), dnaTyped = false;
  if (dnaH) onScreen(dnaH, function (v) { if (v && !dnaTyped) { dnaTyped = true; typeSeq($$('.tw', dnaH), 85); } }, '-15% 0px');

  /* ---- forms: placeholders only, nothing is sent ---- */
  $$('form[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[required]', f).filter(function (i) { return !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); });
      var note = $('.form-note', f);
      if (bad.length) { bad[0].focus(); note.textContent = 'Please fill in the required field' + (bad.length > 1 ? 's.' : '.'); return; }
      note.classList.add('is-draft');
      note.textContent = 'Draft preview: this form is not connected yet. Nothing was sent.';
    });
  });

  /* ---- 1. hero constellation (gold fine lines, slow) ---- */
  var hc = $('#heroCanvas');
  if (hc && !reduce) {
    var H = fit(hc), pts = [], N = mobile ? 26 : 48;
    for (var i = 0; i < N; i++) pts.push({ x: Math.random() * H.w, y: Math.random() * H.h, vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12, r: Math.random() * 1.4 + .4 });
    window.addEventListener('resize', function () { H = fit(hc); });
    loop(hc, function () {
      var c = H.c; c.clearRect(0, 0, H.w, H.h);
      for (var i = 0; i < N; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > H.w) p.vx *= -1; if (p.y < 0 || p.y > H.h) p.vy *= -1;
        for (var j = i + 1; j < N; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, dd = dx * dx + dy * dy;
          if (dd < 18000) { c.strokeStyle = 'rgba(207,150,101,' + (0.22 * (1 - dd / 18000)).toFixed(3) + ')'; c.lineWidth = .7; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
        }
        c.fillStyle = 'rgba(176,85,57,.45)'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill();
      }
    });
  }
  /* book tilt follows the pointer (desktop) */
  var tilt = $('#bookTilt');
  if (tilt && !reduce && matchMedia('(hover:hover)').matches) {
    $('#heroBook').addEventListener('pointermove', function (e) {
      var r = this.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.setProperty('--ry', (x * 16 - 4).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
    });
    $('#heroBook').addEventListener('pointerleave', function () { tilt.style.removeProperty('--ry'); tilt.style.removeProperty('--rx'); });
  }

  /* ---- 2. wounds have a GPS: two wounds find each other ---- */
  var gs = $('#gpsSvg');
  if (gs && !reduce) {
    var pa = $('#gpsA'), pb = $('#gpsB'), la = pa.getTotalLength(), lb = pb.getTotalLength();
    var da = $('.gps-dot.a', gs), db = $('.gps-dot.b', gs), meet = $('.gps-meet', gs), t0 = 0;
    loop(gs, function (t) {
      if (!t0) t0 = t;
      var k = ((t - t0) % 5200) / 5200, m = Math.min(k / .62, 1), e = m < .5 ? 2 * m * m : 1 - Math.pow(-2 * m + 2, 2) / 2;
      var A = pa.getPointAtLength(la * e), B = pb.getPointAtLength(lb * e);
      da.setAttribute('transform', 'translate(' + A.x + ' ' + A.y + ')'); db.setAttribute('transform', 'translate(' + B.x + ' ' + B.y + ')');
      var f = k < .62 ? 0 : Math.sin(seg(k, .62, 1) * Math.PI);
      meet.style.opacity = f; meet.style.transform = 'scale(' + (0.4 + f * 1.1) + ')';
    });
  } else if (gs) { $('.gps-dot.a', gs).setAttribute('transform', 'translate(200 150)'); $('.gps-dot.b', gs).setAttribute('transform', 'translate(200 150)'); $('.gps-meet', gs).style.opacity = 1; }

  /* ---- 3. Big I -> little i -> Big I ---- */
  var bigi = $('#big-i'), stage = $('#bigiStage'), steps = $$('.bigi-step'), cracks = $('#bigiCanvas');
  function drawCracks() {
    if (!cracks || reduce) return;
    var C = fit(cracks), c = C.c, cx = C.w / 2, cy = C.h * .45;
    c.clearRect(0, 0, C.w, C.h); c.strokeStyle = 'rgba(207,150,101,.35)'; c.lineWidth = 1.1;
    for (var i = 0; i < 14; i++) {
      var a = i / 14 * 6.283 + Math.random() * .3, x = cx + Math.cos(a) * 40, y = cy + Math.sin(a) * 40;
      c.beginPath(); c.moveTo(x, y);
      for (var s = 0; s < 9; s++) { a += (Math.random() - .5) * .7; var L = 25 + Math.random() * 45; x += Math.cos(a) * L; y += Math.sin(a) * L; c.lineTo(x, y); }
      c.stroke();
    }
  }
  drawCracks(); window.addEventListener('resize', drawCracks);
  var LIGHT = [247, 240, 230], LIGHT2 = [239, 228, 211], DARK = [20, 19, 15], DARK2 = [8, 8, 6], GOLD = [255, 246, 216];
  function mix(a, b, t) { return Math.round(lerp(a[0], b[0], t)) + ' ' + Math.round(lerp(a[1], b[1], t)) + ' ' + Math.round(lerp(a[2], b[2], t)); }
  function bigiUpdate() {
    if (!bigi || reduce) return;
    var r = bigi.getBoundingClientRect(), span = r.height - window.innerHeight;
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    var p = clamp(-r.top / span, 0, 1), s = stage.style;
    var dark = seg(p, .14, .34) * (1 - seg(p, .64, .8));          // into the darkness, then out into the light
    s.setProperty('--bg1', mix(LIGHT, DARK, dark)); s.setProperty('--bg2', mix(LIGHT2, DARK2, dark));
    s.setProperty('--crack', (seg(p, .2, .4) * (1 - seg(p, .62, .72))).toFixed(3));
    var shrink = seg(p, .14, .42), back = seg(p, .7, .86);
    s.setProperty('--bs', (back > 0 ? lerp(.2, 1, back) : lerp(1, .2, shrink)).toFixed(3));
    s.setProperty('--bo', (back > 0 ? back : 1 - seg(p, .3, .42)).toFixed(3));
    s.setProperty('--gc', back > 0 ? 'rgb(' + mix([35, 71, 76], [176, 85, 57], 0) + ')' : '#23474C');
    s.setProperty('--glow', (back * 46).toFixed(1) + 'px');
    var li = seg(p, .34, .44) * (1 - seg(p, .6, .68));
    s.setProperty('--so', li.toFixed(3)); s.setProperty('--ss', lerp(1.15, .7, seg(p, .36, .62)).toFixed(3));
    var burst = seg(p, .62, .76);
    s.setProperty('--burst', (burst * 260).toFixed(1)); s.setProperty('--burstO', (Math.sin(burst * Math.PI) * .95).toFixed(3));
    s.setProperty('--tc', dark > .45 ? '#f1e8d6' : '#23474C');
    var k = p < .14 ? 0 : p < .34 ? 1 : p < .6 ? 2 : p < .76 ? 3 : 4;
    steps.forEach(function (el, i) { el.classList.toggle('on', i === k); });
  }

  /* ---- 4. DNA helix: past darker (ashy yellow) -> future lighter (white) ---- */
  var dc = $('#dnaCanvas');
  if (dc) {
    var D = fit(dc); window.addEventListener('resize', function () { D = fit(dc); });
    function drawDNA(t) {
      var c = D.c, w = D.w, h = D.h, cy = h * (mobile ? .5 : .5), amp = Math.min(h * .2, mobile ? 90 : 150), n = mobile ? 34 : 64, ph = (t || 0) / 1400;
      c.clearRect(0, 0, w, h);
      for (var i = 0; i <= n; i++) {
        var u = i / n, x = u * w, a = u * Math.PI * (mobile ? 4 : 6) + ph;
        var y1 = cy + Math.sin(a) * amp, y2 = cy + Math.sin(a + Math.PI) * amp, z = Math.cos(a);
        var col = [Math.round(lerp(150, 255, u)), Math.round(lerp(132, 253, u)), Math.round(lerp(78, 246, u))];
        var al = lerp(.35, .95, u);
        c.strokeStyle = 'rgba(' + col + ',' + (al * .28).toFixed(3) + ')'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke();
        c.fillStyle = 'rgba(' + col + ',' + (al * (z > 0 ? 1 : .45)).toFixed(3) + ')';
        c.beginPath(); c.arc(x, y1, z > 0 ? 3.2 : 2, 0, 6.283); c.fill();
        c.beginPath(); c.arc(x, y2, z < 0 ? 3.2 : 2, 0, 6.283); c.fill();
      }
    }
    if (reduce) drawDNA(0); else loop(dc, drawDNA);
  }

  /* ---- 5. Mind map ---- */
  var MM = [
    ['The Wound', 'The wounds of childhood cast shadows over our mental well-being, putting us in a reactive state.'],
    ['Reaction', 'When we are wounded, our lens of perception cracks, our reality distorts, and in reaction we either fight, flee, freeze or fawn.'],
    ['Encoding', 'We encode negative core beliefs that act as emotional triggers. Beliefs we buy into, like “I’m not good enough” or “I’m not lovable.”'],
    ['Chaos', 'When negative core beliefs are triggered, they break us down into chaos.'],
    ['Breakdown / Breakthrough', 'When we can no longer defend ourselves through dysfunctional means, we break down, which is an opportunity to break through.'],
    ['Defenses', 'We erect defenses to protect ourselves against pain. However, some defenses lock us into psychological prison.'],
    ['Paradigm Shift', 'You break through, heal your cracked lens of perception, and arrive at a new way of seeing and a new way of being. “The reclamation of your true authentic self.”'],
    ['Healing', 'As you recode into health, you evolve into a better version of yourself.'],
    ['Unity', 'When you break the multigenerational encoding, you can Be The Cause® of better outcomes for your life, and pay it forward to the next generation.']
  ];
  var PH = ['Encode · past', 'Decode · present', 'Recode · future'];
  var nodes = $$('.mm-node'), panel = $('#mmPanel'), cur = 0;
  function show(k) {
    cur = (k + 9) % 9;
    nodes.forEach(function (n, i) { n.classList.toggle('active', i === cur); n.setAttribute('aria-pressed', i === cur); });
    $('#mmImg').src = ROOT + 'img/mm/mm-' + (cur + 1) + '.webp';
    $('#mmName').textContent = MM[cur][0]; $('#mmText').textContent = MM[cur][1];
    $('#mmPhase').textContent = PH[Math.floor(cur / 3)] + ' · Panel ' + (cur + 1);
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
  }
  var board = $('#mmBoard'), route = $('#mmRouteFg');
  if (panel) {
    nodes.forEach(function (n, i) { n.addEventListener('click', function () { show(i); if (window.innerWidth < 900) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); }); });
    $('#mmPrev').addEventListener('click', function () { show(cur - 1); });
    $('#mmNext').addEventListener('click', function () { show(cur + 1); });
    show(0);
    route.setAttribute('pathLength', '1'); route.style.strokeDasharray = '1 1';
  }
  function mmUpdate() {
    if (!board) return;
    var r = board.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    var p = reduce ? 1 : clamp((vh * .78 - r.top) / (r.height), 0, 1);
    route.style.strokeDashoffset = (1 - p).toFixed(4);
    nodes.forEach(function (n, i) { n.classList.toggle('lit', p >= i / 9 + .02 || reduce); });
  }

  /* ---- 6. journal flip-book (pauses on each spread "so people can see the beauty") ---- */
  var fb = $('#flipbook');
  if (fb) {
    var COVER = ROOT + 'img/cover-600.webp', pages = ['p6', 'p58', 'p57', 'p63'].map(function (p) { return ROOT + 'img/flip/' + p + '.webp'; });
    var n = pages.length, L = $('.fb-left img', fb), R = $('.fb-right img', fb), leaf = $('.fb-leaf', fb), F = $('.fb-front img', leaf), B = $('.fb-back img', leaf), k = 0, running = false;
    var pg = function (i) { return i ? pages[(i - 1) % n] : COVER; };
    var set = function (img, src) { img.src = src; img.classList.toggle('is-cover', src === COVER); };
    set(L, pg(0)); set(R, pg(1));
    onScreen(fb, function (v) { if (v) pages.forEach(function (s) { new Image().src = s; }); }, '800px');
    if (!reduce) {
      var turn = function () { set(F, pg(k + 1)); set(B, pg(k + 2)); set(R, pg(k + 3)); leaf.classList.add('is-on', 'is-turning'); };
      leaf.addEventListener('animationend', function () {
        k += 2; set(L, pg(k)); leaf.classList.remove('is-on', 'is-turning');
        if (running) setTimeout(function () { if (running) turn(); }, 2600);
      });
      var start = 0;
      onScreen(fb, function (v) {
        if (v && !running) { running = true; clearTimeout(start); start = setTimeout(function () { if (running && !leaf.classList.contains('is-turning')) turn(); }, 1200); }
        else if (!v) running = false;
      });
    }
  }
  /* journal questions type themselves in, one line at a time */
  var qs = $('#jQs');
  if (qs) {
    var lis = $$('li', qs), typed = false;
    /* reserve each line's final height first, so typing never pushes the page down */
    var reserve = function () { lis.forEach(function (li) { var t = li.textContent; li.style.minHeight = ''; li.textContent = li.getAttribute('data-q'); li.style.minHeight = li.offsetHeight + 'px'; li.textContent = t; }); };
    if (!reduce) { reserve(); window.addEventListener('resize', reserve); }
    if (reduce) lis.forEach(function (li) { li.textContent = li.getAttribute('data-q'); });
    else onScreen(qs, function (v) {
      if (!v || typed) return; typed = true;
      lis.forEach(function (li) { li.setAttribute('data-tw', li.getAttribute('data-q')); });
      typeSeq(lis, 38);
    }, '-10% 0px');
  }

  /* ---- 9. Unity globe ---- */
  var gc = $('#globeCanvas');
  if (gc) {
    var G = fit(gc); window.addEventListener('resize', function () { G = fit(gc); });
    var NP = mobile ? 420 : 760, P = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (var gi = 0; gi < NP; gi++) { var yy = 1 - gi / (NP - 1) * 2, rr = Math.sqrt(1 - yy * yy); P.push([Math.cos(ga * gi) * rr, yy, Math.sin(ga * gi) * rr]); }
    var LINKS = []; for (var li2 = 0; li2 < 26; li2++) LINKS.push([Math.floor(Math.random() * NP), Math.floor(Math.random() * NP)]);
    function drawGlobe(t) {
      var c = G.c, w = G.w, h = G.h, R0 = Math.min(w, h) * .4, cx = w / 2, cy = h / 2, rot = (t || 0) / 9000, cs = Math.cos(rot), sn = Math.sin(rot), tilt = .35, ct = Math.cos(tilt), st = Math.sin(tilt);
      c.clearRect(0, 0, w, h);
      var g = c.createRadialGradient(cx, cy, R0 * .2, cx, cy, R0 * 1.25);
      g.addColorStop(0, 'rgba(70,150,190,.22)'); g.addColorStop(.8, 'rgba(20,70,110,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R0 * 1.25, 0, 6.283); c.fill();
      /* the sphere itself: soft body, bright rim, turning meridians, so it reads as a globe */
      var body = c.createRadialGradient(cx - R0 * .35, cy - R0 * .4, R0 * .1, cx, cy, R0);
      body.addColorStop(0, 'rgba(120,190,220,.22)'); body.addColorStop(1, 'rgba(10,50,80,.10)');
      c.fillStyle = body; c.beginPath(); c.arc(cx, cy, R0, 0, 6.283); c.fill();
      c.strokeStyle = 'rgba(232,196,143,.55)'; c.lineWidth = 1.4; c.beginPath(); c.arc(cx, cy, R0, 0, 6.283); c.stroke();
      c.lineWidth = .8;
      for (var m = 0; m < 6; m++) { var ang = rot + m * Math.PI / 6, rx = Math.abs(Math.cos(ang)) * R0; c.strokeStyle = 'rgba(232,196,143,.16)'; c.beginPath(); c.ellipse(cx, cy, rx, R0, 0, 0, 6.283); c.stroke(); }
      for (var la = -2; la <= 2; la++) { var yy2 = la * R0 * .38, rr2 = Math.sqrt(R0 * R0 - yy2 * yy2); c.strokeStyle = 'rgba(232,196,143,.14)'; c.beginPath(); c.ellipse(cx, cy + yy2 * ct, rr2, rr2 * st, 0, 0, 6.283); c.stroke(); }
      var proj = function (q) { var x = q[0] * cs - q[2] * sn, z = q[0] * sn + q[2] * cs, y = q[1] * ct - z * st; z = q[1] * st + z * ct; return [cx + x * R0, cy + y * R0, z]; };
      for (var i = 0; i < NP; i++) {
        var p = proj(P[i]); if (p[2] < -0.05) { c.fillStyle = 'rgba(160,200,220,.12)'; c.fillRect(p[0], p[1], 1.2, 1.2); continue; }
        c.fillStyle = 'rgba(240,206,150,' + (0.45 + p[2] * .55).toFixed(3) + ')'; c.beginPath(); c.arc(p[0], p[1], 1 + p[2] * 1.4, 0, 6.283); c.fill();
      }
      c.lineWidth = 1;
      for (var j = 0; j < LINKS.length; j++) {
        var a = proj(P[LINKS[j][0]]), b = proj(P[LINKS[j][1]]);
        if (a[2] < 0 || b[2] < 0) continue;
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = mx - cx, dy = my - cy, dl = Math.sqrt(dx * dx + dy * dy) || 1;
        c.strokeStyle = 'rgba(255,236,190,' + (Math.min(a[2], b[2]) * .55).toFixed(3) + ')';
        c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx + dx / dl * 40, my + dy / dl * 40, b[0], b[1]); c.stroke();
      }
    }
    if (reduce) drawGlobe(0); else loop(gc, drawGlobe);
  }

  onScroll();
})();

/* ---- v5: self-check (removed from v6, Judy 12-08); this block exits when #selfCheck is absent ---- */
(function () {
  var f = document.getElementById('selfCheck'); if (!f) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var qs = [].slice.call(f.querySelectorAll('.sc-q')), out = document.getElementById('checkOut'), back = document.getElementById('scBack'),
      again = document.getElementById('scAgain'), count = document.getElementById('scCount'), bars = [].slice.call(f.querySelectorAll('.sc-prog i')),
      ans = [null, null, null, null, null, null], cur = 0, timer = null;
  f.classList.add('is-live');
  function paint() {
    bars.forEach(function (b, k) { b.classList.toggle('on', ans[k] !== null); b.classList.toggle('now', k === cur && !f.classList.contains('is-done')); });
    qs.forEach(function (q, k) { [].slice.call(q.querySelectorAll('button')).forEach(function (b) { b.setAttribute('aria-pressed', String(ans[k] === b.getAttribute('data-v'))); }); });
  }
  function go(i, focus) {
    clearTimeout(timer); timer = null; cur = i;
    qs.forEach(function (q, k) { q.hidden = k !== i; q.classList.toggle('in', k === i); });
    back.hidden = i === 0; out.hidden = true; f.classList.remove('is-done');
    count.textContent = 'Question ' + (i + 1) + ' of 6';
    paint();
    if (focus) { var b = qs[i].querySelector('[aria-pressed="true"]') || qs[i].querySelector('button'); b.focus({ preventScroll: true }); }
  }
  function result() {
    var n = 0, y = 0, u = 0;
    ans.forEach(function (v) { if (v === 'n') n++; else if (v === 'y') y++; else u++; });
    var r = u >= 3 ? 'both' : n >= 4 ? 'na' : n === 3 ? 'both' : 'cw';
    qs.forEach(function (q) { q.hidden = true; });
    f.classList.add('is-done'); back.hidden = false; count.textContent = 'Your reflection';
    out.hidden = false; out.setAttribute('data-path', r);
    [].slice.call(out.querySelectorAll('[data-r]')).forEach(function (el) { el.hidden = el.getAttribute('data-r') !== r; });
    paint();
    out.focus({ preventScroll: true });
    out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  f.addEventListener('click', function (e) {
    var b = e.target.closest('.sc-q button'); if (!b || timer) return;
    var i = qs.indexOf(b.closest('.sc-q')); if (i !== cur) return;
    ans[i] = b.getAttribute('data-v'); paint();
    timer = setTimeout(function () { timer = null; if (i < 5) go(i + 1, true); else result(); }, reduce ? 0 : 260);
  });
  back.addEventListener('click', function () { go(f.classList.contains('is-done') ? 5 : Math.max(cur - 1, 0), true); });
  again.addEventListener('click', function () { ans = [null, null, null, null, null, null]; go(0, true); f.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
  go(0, false);
})();

/* ---- v4: sticky phone CTA hides over the footer so it never covers content ---- */
(function () {
  var s = document.getElementById('stickyCta'), ft = document.querySelector('.footer'); if (!s || !ft || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('has-sticky');
  /* hidden on the first screen (it would sit on the hero text) and over the footer */
  var overFoot = false;
  function upd() { s.classList.toggle('off', overFoot || window.scrollY < window.innerHeight * .6); }
  new IntersectionObserver(function (es) { overFoot = es[0].isIntersecting; upd(); }).observe(ft);
  window.addEventListener('scroll', upd, { passive: true }); upd();
})();

/* ---- v5: the logo on home goes all the way to the top (Simas 12-05) ---- */
(function () {
  [].slice.call(document.querySelectorAll('a.brand[href="#top"], a.foot-brand[href="#top"]')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var r = document.documentElement, t = document.querySelector('[aria-controls="nav"], .nav-toggle');
      if (r.classList.contains('nav-open')) { r.classList.remove('nav-open'); if (t) t.setAttribute('aria-expanded', 'false'); }
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', location.pathname);
    });
  });
})();

/* ---- v6 (Judy 12-08): the reduction of the self. Scroll moves the Big I one wound at a time down to the little I, and back.
   Transform/opacity only; one rect read per frame while on screen. Reduced motion or no JS = the 3 static frames. ---- */
(function () {
  var sec = document.getElementById('reduction'); if (!sec) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement; root.classList.add('red-live');
  var K = +sec.getAttribute('data-k'), glyph = sec.querySelector('.red-glyph'),
      chips = [].slice.call(sec.querySelectorAll('.red-chips li')), caps = [].slice.call(sec.querySelectorAll('.red-cap')),
      S = [1.0, 0.897, 0.795, 0.693, 0.59, 0.488, 0.385, 0.283, 0.14, 1.0], css = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')), on = false, cur = -1, raf = 0;
  function upd() {
    raf = 0;
    var r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight), p = Math.min(1, Math.max(0, -r.top / span)),
        k = Math.min(K - 1, Math.floor(p * K));
    if (k === cur) return; cur = k;
    if (!css) glyph.style.transform = 'scale(' + S[k] + ')';
    chips.forEach(function (c, i) { c.classList.toggle('on', i + 1 === k); c.classList.toggle('past', i + 1 < k); });
    caps.forEach(function (c, i) { c.classList.toggle('on', i === k); });
    sec.classList.toggle('is-little', k === K - 2); sec.classList.toggle('is-back', k === K - 1);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) upd(); }).observe(sec); else on = true;
  window.addEventListener('scroll', function () { if (on && !raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
})();

/* ---- v6: GA4 key events (Judy's GA shows zero key events). Fires ONLY if her gtag is on the page;
   this draft loads NO GA tag or ID, so the noindex draft never sends data to her property. ---- */
(function () {
  function ev(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var t = a.textContent || '', out = /healingchildhoodwounds\.com|authorize-checkout/.test(a.href);
    if (/\$9\.99/.test(t)) {
      ev('booklet_click', { link_url: a.href });
      if (out) ev('begin_checkout', { currency: 'USD', value: 9.99, items: [{ item_name: 'Frostbitten booklet' }] });
    } else if (/\$(395|495)/.test(t) || /healing-childhood-wounds-course|#offer|program\//.test(a.getAttribute('href'))) {
      ev('program_interest', { program: 'healing_childhood_wounds', price: 395 });
      if (out) ev('begin_checkout', { currency: 'USD', value: 395, items: [{ item_name: 'Healing Childhood Wounds program' }] });
    }
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f || !f.matches || !f.matches('form[data-form]')) return;
    var ok = [].every.call(f.querySelectorAll('[required]'), function (i) { return i.value.trim() && (i.type !== 'email' || /^\S+@\S+\.\S+$/.test(i.value)); });
    if (ok) ev('sign_up', { method: f.getAttribute('data-form') });
  }, true);
})();

/* ---- v7.2: calm hero. Headline lines rise in on load (CSS); the portrait drifts up to 18px with the scroll.
   Nothing pins, nothing dims, nothing covers a button. Reduced motion = static. ---- */
(function () {
  var s = document.getElementById('top'); if (!s || !s.classList.contains('hz')) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var img = s.querySelector('.hz-img'), raf = 0;
  function upd() { raf = 0; var r = s.getBoundingClientRect(); if (r.bottom < 0) return; var p = Math.min(1, Math.max(0, -r.top / r.height)); img.style.transform = 'translate3d(0,' + (-18 * p).toFixed(1) + 'px,0)'; }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
})();

/* ---- v7.3: the sticky $9.99 bar steps aside while any in-page button or form is on screen (nothing covers a button) ---- */
(function () {
  var sc = document.getElementById('stickyCta'); if (!sc || !('IntersectionObserver' in window)) return;
  var seen = new Set();
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }); sc.classList.toggle('yield', seen.size > 0); }, { rootMargin: '0px 0px -2px 0px' });
  [].forEach.call(document.querySelectorAll('main a.btn, main button.btn, main form, #reduction'), function (el) { io.observe(el); });
})();

/* ---- v7.3: hero booklet turns toward you with the scroll; inside pages fan out; real counters (30+, 500+).
   Transform/opacity only. Reduced motion = static. Nothing sits over a button. ---- */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement; root.classList.add('v73-live');
  var hero = document.getElementById('top'), bk = document.querySelector('.bk3-in'), fz = document.getElementById('booklet'), raf = 0;
  function clamp(v) { return Math.min(1, Math.max(0, v)); }
  function upd() {
    raf = 0; var H = innerHeight;
    if (hero && bk) { var r = hero.getBoundingClientRect(); if (r.bottom > 0) bk.style.setProperty('--p', clamp(-r.top / (r.height * .8)).toFixed(3)); }
    if (fz) { var q = fz.getBoundingClientRect(); if (q.top < H && q.bottom > 0) fz.style.setProperty('--f', clamp((H - q.top) / (H * .9)).toFixed(3)); }
  }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  var cs = [].slice.call(document.querySelectorAll('[data-count]'));
  if (cs.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target);
      var el = e.target, n = +el.getAttribute('data-count'), t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    }); }, { threshold: .6 });
    cs.forEach(function (c) { io.observe(c); });
  }
})();

/* ---- v7.5: layered parallax of her art (transform only, only while on screen). Reduced motion = static. ---- */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = [].slice.call(document.querySelectorAll('[data-depth]')); if (!els.length) return;
  var on = new Set(), raf = 0;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? on.add(e.target) : on.delete(e.target); }); tick(); }, { rootMargin: '120px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { on.add(el); });
  function upd() { raf = 0; var H = innerHeight; on.forEach(function (el) { var s = el.parentNode.getBoundingClientRect(); var c = (s.top + s.height / 2 - H / 2); var m = innerWidth < 761 ? 10 : 28, v = Math.max(-m, Math.min(m, c * -(+el.getAttribute('data-depth')) * .25)); el.style.transform = 'translate3d(0,' + v.toFixed(1) + 'px,0)'; }); }
  function tick() { if (!raf) raf = requestAnimationFrame(upd); }
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
})();
