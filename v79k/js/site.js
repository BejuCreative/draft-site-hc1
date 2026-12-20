/* Healing Childhood Wounds v79c (from v79b) — BEJÚ draft, multi-page. No network calls and no forms: until a form is wired, its place says "call 310-651-7644". */
(function () {
  'use strict';

  /* ---- config ---- */
  var SHOW_PHONE = true;               // Judy 12-09 call: the centre number "all over the place" (+ the floating Call now)
  var PUBLIC_PHONE = '310-651-7644';   // the only public number, never her personal one
  var CONSULT_PAY_URL = 'https://buy.stripe.com/9B6bJ38QlaMU3wsgS43ks03'; // v79k (12-20): Dr. Judy's Stripe Payment Link, $295 consultation

  var d = document, root = d.documentElement;
  var ROOT = root.getAttribute('data-root') || '';   // '' on the home page, '../' on sub-pages
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* v79e: ONE switch for every looping animation (DNA, globe, journal page-turn, $295 ring, silk, CSS glows).
     Starts paused with Reduce Motion; otherwise remembers the visitor's choice. The hero button flips it. */
  var MKEY = 'hcw-motion-paused', mSubs = [], mPaused = reduce;
  try { if (!reduce && localStorage.getItem(MKEY) === '1') mPaused = true; } catch (e) {}
  root_motion(mPaused);
  function root_motion(p) { document.documentElement.classList.toggle('motion-off', p); }
  function setMotion(p, save) {
    mPaused = p; root_motion(p);
    if (save) { try { localStorage.setItem(MKEY, p ? '1' : '0'); } catch (e) {} }
    mSubs.forEach(function (f) { f(p); });
  }
  window.HCWMotion = { paused: function () { return mPaused; }, on: function (f) { mSubs.push(f); } };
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
    var on = false, raf = 0, seen = false, still = false;
    function tick(t) { if (reduce || mPaused) { on = false; return; } draw(t); if (on) raf = requestAnimationFrame(tick); }   // v78: also stops if Reduce Motion is switched on; v79e: and with the pause button
    function sync() {
      var go = seen && !d.hidden && !mPaused;
      if (go && !on) { on = true; raf = requestAnimationFrame(tick); }
      else if (!go && on) { on = false; cancelAnimationFrame(raf); }
      if (seen && mPaused && !still) { still = true; draw(0); }   // v79e: paused from the start = one still frame, never a blank canvas
    }
    onScreen(el, function (v) { seen = v; sync(); }, '100px');
    d.addEventListener('visibilitychange', sync);   // v78: no drawing in a hidden tab
    mSubs.push(sync);
    window.addEventListener('resize', function () { still = false; if (seen && mPaused && !reduce) { still = true; draw(0); } });   // v79e: a resize clears the canvas; redraw the frozen frame (runs after the canvas's own fit())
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

  /* ---- $295 consult: pay first, then Dr. Judy reaches out (Judy 12-09) ---- */
  /* v79c: no pay link yet -> every consult button is a plain "Call to book" tel: link (no fake payment).
     Set CONSULT_PAY_URL and the same buttons pay again. */
  if (CONSULT_PAY_URL) {
    $$('[data-consult-pay]').forEach(function (a) {
      a.href = CONSULT_PAY_URL;
      var w = d.createTreeWalker(a, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode())) t.nodeValue = t.nodeValue.replace(/call to book/i, function (m) { return m[0] === 'C' ? 'Book now' : 'book now'; });
    });
    $$('[data-consult-note]').forEach(function (p) { p.textContent = 'After you pay, Dr. Judy\u2019s team will call you to schedule. 50-minute session \u00b7 California residents only.'; });
    /* v79d: with a pay link the call twin returns next to each pay button (no pay link = one call button only) */
    $$('[data-pay-pair]').forEach(function (a) { a.hidden = false; });
    $$('[data-call-line]').forEach(function (p) { p.hidden = true; });
  }

  /* ---- header, nav, progress ---- */
  var header = $('#siteHeader'), bar = $('.progress i');
  function setHH() { root.style.setProperty('--hh', header.offsetHeight + 'px'); }
  setHH(); window.addEventListener('resize', setHH);
  var ticking = false;
  function onScroll() {
    ticking = false;
    var fxs = fxRead();   // v78: all reads before any write
    var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    root.classList.toggle('is-scrolled', y > 40);
    root.classList.toggle('chip-off', y > 8);   // v79d: phone Frostbitten chip leaves on the first scroll, never over a button
    if (bar) bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    fxWrite(fxs); bigiUpdate(); mmUpdate();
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
    }, { rootMargin: '0px 0px 45% 0px' });   // v76: reveal just before it scrolls in, so no screen reads empty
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
  if (dnaH) onScreen(dnaH, function (v) { if (v && !dnaTyped) { dnaTyped = true; typeSeq($$('.tw', dnaH), 55); } }, '0px 0px 20% 0px');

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

  /* v79e: the hero button pauses / plays ALL animations (aria-pressed = paused). Not shown with Reduce Motion: everything already rests. */
  (function () {
    var b = $('#silkPause'); if (reduce) return;
    if (!b) {   // every other page: the same switch as a quiet text button in the footer legal line
      var fl = $('.foot-legal'); if (!fl) return;
      b = d.createElement('button'); b.type = 'button'; b.className = 'motion-toggle'; b.innerHTML = '<span class="sr-only"></span>';
      fl.appendChild(b);
      var vis = d.createElement('span'); vis.setAttribute('aria-hidden', 'true'); b.appendChild(vis);
      b.paintVis = function (w) { vis.textContent = w; };
    }
    var t = $('.sr-only', b);
    function paint() { b.setAttribute('aria-pressed', String(mPaused)); var w = mPaused ? 'Play animations' : 'Pause animations'; t.textContent = w; b.title = w; if (b.paintVis) b.paintVis(w); }
    paint(); b.hidden = false;
    b.addEventListener('click', function () { setMotion(!mPaused, true); paint(); });
  })();
  /* ---- 1. hero silk. v79b: the v78 WebGL silk lives in js/silk.js and loads only on screens over 768 px with motion on.
     Phones (768 px and under) and Reduce Motion get one still frame of the same silk (img/silk-*.webp); phones add a slow
     CSS drift + sheen (transform/opacity only) that pauses off screen, in a hidden tab and with the pause button. ---- */
  var silk = $('#heroSilk'), silkStill = null;
  if (silk) (function () {
    var hero = silk.parentNode;
    if (!(window.matchMedia && matchMedia('(max-width:768px)').matches) && !reduce) {
      var s = d.createElement('script'); s.src = ROOT + 'js/silk.js?v=79h';
      s.onload = function () {
        window.HCWSilk({ silk: silk, $: $, clamp: clamp, onScreen: onScreen, mobile: mobile,
          reduce: function () { return reduce; }, paused: function () { return mPaused; }, onMotion: function (f) { mSubs.push(f); }, setStill: function (f) { silkStill = f; } });
      };
      d.head.appendChild(s); return;
    }
    hero.classList.add('silk-lite');
    if (reduce) { silk.dataset.state = 'still'; return; }   // calm: the still frame, nothing moves
    var inView = true;
    silk.dataset.state = 'drift'; hero.classList.add('silk-drift');   // the drift only exists when motion was on at load, with its pause controls
    function sync() { hero.classList.toggle('silk-hold', mPaused || !inView || d.hidden); }
    onScreen(hero, function (v) { inView = v; sync(); });
    d.addEventListener('visibilitychange', sync);
    mSubs.push(sync);
    silkStill = function () { silk.dataset.state = 'still'; };
  })();

  /* ---- v78 opening: two teal silk halves part around the gold trinity (home, once per load, never with reduced motion or a #link) ---- */
  var veil = $('#veil');
  if (veil) {
    var unveil = function () { veil.remove(); root.classList.remove('veil-run'); };
    if (!root.classList.contains('veil-run')) unveil();
    else { veil.addEventListener('animationend', function (e) { if (e.animationName === 'vlout') unveil(); }); setTimeout(unveil, 4600);
      /* v79c: a visitor who scrolls (or jumps to the footer) during the intro gets the page at once, never the full-screen veil over it */
      if (window.scrollY > 0) unveil(); else window.addEventListener('scroll', unveil, { once: true, passive: true }); }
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

  /* ---- v78 scroll moments: one progress value per section, transform/opacity only. CSS default = the finished
     state, so reduced motion (no .fx) shows every part complete and still. All rects are read first, then written. ---- */
  var FX = [];
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  /* progress 0 when the element's top is at a*screen, 1 at b*screen */
  function prog(r, a, b) { var vh = window.innerHeight; return clamp((a * vh - r.top) / ((a - b) * vh), 0, 1); }
  /* where a moved child sits in the layout: its still parent's box + offsetTop (offsets ignore transforms) */
  function lay(el, par, pr) { var t = pr.top + el.offsetTop - (el.offsetParent === par ? par.clientTop * -1 : par.offsetTop); return { top: t, bottom: t + el.offsetHeight }; }
  function near(r) { var vh = window.innerHeight; return r.bottom > -vh * .3 && r.top < vh * 1.3; }
  function fxRead() { return FX.map(function (f) { return f.read(); }); }
  function fxWrite(st) { FX.forEach(function (f, i) { if (st[i]) f.write(st[i]); }); }
  function fxUpdate() { fxWrite(fxRead()); }
  if (!reduce) root.classList.add('fx');
  var mqR = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (mqR && mqR.addEventListener) mqR.addEventListener('change', function (e) {
    if (!e.matches || reduce) return;
    reduce = true; root.classList.remove('fx'); FX.length = 0;
    $$('.ds-cover, .ds-leaf').forEach(function (el) { el.style.transform = ''; el.classList.remove('is-back'); });
    $$('.gps-dot').forEach(function (g) { g.setAttribute('transform', 'translate(200 150)'); });
    var gm = $('.gps-meet'); if (gm) { gm.style.opacity = 1; gm.style.transform = ''; }
    if (silkStill) silkStill();
  });

  /* 2a. Encode -> Decode -> Recode: a gold thread runs through the three steps; each one lights up and its word decodes from DNA letters */
  var flow = $('#flow');
  if (flow && !reduce) (function () {
    var lis = $$('li', flow), lit = [];
    lis.forEach(function (li) { var w = $('b', li); w.setAttribute('data-s', w.textContent); });
    function cipher(w) {
      var txt = w.textContent, n = 0, N = 16;
      w.classList.add('scr');
      (function step() {
        n++; var k = Math.floor(txt.length * n / N), out = txt.slice(0, k);
        for (var j = k; j < txt.length; j++) out += 'ACGT'[Math.floor(Math.random() * 4)];
        w.setAttribute('data-s', out);
        if (n < N) setTimeout(step, 42); else { w.classList.remove('scr'); w.setAttribute('data-s', txt); }
      })();
    }
    function size() { flow.style.setProperty('--w', flow.offsetWidth + 'px'); flow.style.setProperty('--h', flow.offsetHeight + 'px'); }
    size(); window.addEventListener('resize', size);
    FX.push({
      read: function () { var r = flow.getBoundingClientRect(); return near(r) && { p: prog(r, .9, .38) }; },
      write: function (o) {
        flow.style.setProperty('--p', o.p.toFixed(4));
        lis.forEach(function (li, i) {
          var on = o.p >= (i * .36 + .12);
          if (on !== !!lit[i]) { lit[i] = on; li.classList.toggle('lit', on); if (on) setTimeout(cipher, 300, $('b', li)); }
        });
      }
    });
  })();

  /* 2b. the dossier opens with the scroll: the cover swings over, two loose pages flutter after it */
  var ds = $('.dossier');
  if (ds && !reduce) (function () {
    var cov = $('.ds-cover', ds), leaves = $$('.ds-leaf', ds), back = null;
    FX.push({
      read: function () { var r = ds.getBoundingClientRect(); return near(r) && { p: prog(r, .85, .3) }; },
      write: function (o) {
        var e = ease(o.p), a = 180 - 170 * e;
        cov.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
        if ((a > 90) !== back) { back = a > 90; cov.classList.toggle('is-back', back); }
        leaves.forEach(function (lf, k) {
          var ek = ease(clamp(o.p * 1.3 - .14 * (k + 1), 0, 1));
          lf.style.transform = 'rotateY(' + (180 - 172 * ek).toFixed(2) + 'deg)';
        });
        ds.style.setProperty('--e', e.toFixed(4));
      }
    });
  })();

  /* ---- 2. wounds have a GPS: two wounds find each other (v78: driven by the scroll, then they detonate) ---- */
  var gs = $('#gpsSvg');
  if (gs && !reduce) {
    var gfig = $('#gps'), pa = $('#gpsA'), pb = $('#gpsB'), lenA = pa.getTotalLength(), lenB = pb.getTotalLength();
    var da = $('.gps-dot.a', gs), db = $('.gps-dot.b', gs), meet = $('.gps-meet', gs), trails = $$('.gps-trail', gs);
    var rings = $$('.gps-blast circle', gs), rays = $('.gps-blast path', gs), blasted = false;
    onScreen(gfig, function (v) { gfig.classList.toggle('is-on', v); });
    FX.push({
      read: function () { var r = gfig.getBoundingClientRect(); return near(r) && { p: prog(r, .85, .12) }; },
      write: function (o) {
        var e = ease(seg(o.p, 0, .6)), bm = seg(o.p, .6, .95);
        var A = pa.getPointAtLength(lenA * e), B = pb.getPointAtLength(lenB * e);
        da.setAttribute('transform', 'translate(' + A.x.toFixed(1) + ' ' + A.y.toFixed(1) + ')');
        db.setAttribute('transform', 'translate(' + B.x.toFixed(1) + ' ' + B.y.toFixed(1) + ')');
        trails.forEach(function (t) { t.style.strokeDashoffset = (1 - e).toFixed(4); });
        meet.style.opacity = bm > 0 ? Math.max(.35, 1 - bm * .5) : e > .9 ? (e - .9) * 10 * .6 : 0;
        meet.style.transform = 'scale(' + (0.4 + bm * 1.6 + (e > .9 ? .3 : 0)).toFixed(3) + ')';
        rings.forEach(function (c, k) { var q = clamp(bm * 1.25 - k * .12, 0, 1); c.style.transform = 'scale(' + (1 + q * (2.2 + k * 1.3)).toFixed(3) + ')'; c.style.opacity = q > 0 ? (1 - q).toFixed(3) : 0; });
        rays.style.opacity = bm > 0 ? (1 - bm).toFixed(3) : 0; rays.style.transform = 'scale(' + (1 + bm * 1.6).toFixed(3) + ')';
        if (bm > 0 && !blasted) { blasted = true; gfig.classList.add('blast'); }
        else if (bm === 0 && blasted) { blasted = false; gfig.classList.remove('blast'); }
      }
    });
  } else if (gs) { $('.gps-dot.a', gs).setAttribute('transform', 'translate(200 150)'); $('.gps-dot.b', gs).setAttribute('transform', 'translate(200 150)'); $('.gps-meet', gs).style.opacity = 1; }

  /* 2c. the choice: three cards dealt from one deck by the scroll; on desktop they lean to the pointer and catch the light */
  var chg = $('#chGrid');
  if (chg && !reduce) (function () {
    var cards = $$('.ch-card', chg);
    FX.push({
      read: function () {
        var r = chg.getBoundingClientRect(); if (!near(r)) return false;
        return { wide: window.innerWidth > 860, p: prog(r, 1, .58), ps: cards.map(function (c) { return prog(lay(c, chg, r), 1.02, .62); }) };
      },
      write: function (o) {
        cards.forEach(function (c, i) {
          var k = i - 1, e = ease(o.wide ? o.p : o.ps[i]), sd = i % 2 ? 1 : -1, q = 1 - e;
          c.style.setProperty('--dx', (o.wide ? -k * 104 * q : sd * 46 * q).toFixed(2) + '%');
          c.style.setProperty('--dy', (o.wide ? Math.abs(k) * 26 * q : 30 * q).toFixed(1) + 'px');
          c.style.setProperty('--dr', ((o.wide ? k * 9 : sd * 12) * q).toFixed(2) + 'deg');
        });
      }
    });
    if (matchMedia('(hover:hover)').matches) cards.forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  })();

  /* 2d. the healing tools stand up one by one as they arrive; the best one keeps a moving gold edge */
  var tg = $('#toolsGrid');
  if (tg && !reduce) (function () {
    var items = $$('#toolsGrid > li');
    onScreen(tg, function (v) { tg.classList.toggle('is-on', v); });
    FX.push({
      read: function () { var r = tg.getBoundingClientRect(); return near(r) && { ps: items.map(function (li) { return prog(lay(li, tg, r), 1.04, .7); }) }; },
      write: function (o) { items.forEach(function (li, i) { li.style.setProperty('--fe', ease(o.ps[i]).toFixed(4)); }); }
    });
  })();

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
    var moonIn = seg(p, .1, .34), moonOut = seg(p, .7, .84);
    var dark = seg(p, .14, .34) * (1 - seg(p, .66, .8));                 // the shadow falls, then lifts
    s.setProperty('--bg1', mix(LIGHT, DARK, dark)); s.setProperty('--bg2', mix(LIGHT2, DARK2, dark));
    s.setProperty('--mx', (moonOut > 0 ? lerp(0, 260, moonOut) : lerp(-260, 0, moonIn)).toFixed(1) + '%');
    s.setProperty('--corona', (seg(p, .3, .4) * (1 - moonOut) * .6).toFixed(3));
    s.setProperty('--sunO', (1 - .55 * seg(p, .3, .5) * (1 - moonOut)).toFixed(3));
    s.setProperty('--sunS', (1 + moonOut * .12).toFixed(3));
    s.setProperty('--crack', '0');
    var shrink = seg(p, .3, .56), back = seg(p, .72, .86);
    s.setProperty('--bs', (back > 0 ? lerp(.25, 1, back) : lerp(1, .25, shrink)).toFixed(3));
    s.setProperty('--bo', (back > 0 ? back : 1 - seg(p, .46, .56)).toFixed(3));
    s.setProperty('--gc', dark > .45 && back === 0 ? '#5f7b78' : '#23474C');
    s.setProperty('--glow', (back > 0 ? 18 + back * 34 : 18 * (1 - moonIn)).toFixed(1) + 'px');
    var li = seg(p, .5, .58) * (1 - seg(p, .68, .74));
    s.setProperty('--so', li.toFixed(3)); s.setProperty('--ss', '1');
    var burst = seg(p, .7, .84);
    s.setProperty('--burst', (burst * 260).toFixed(1)); s.setProperty('--burstO', (Math.sin(burst * Math.PI) * .8).toFixed(3));
    s.setProperty('--tc', dark > .45 ? '#f1e8d6' : '#23474C');
    s.setProperty('--sc', dark > .45 ? '#E8C48F' : '#8f412b');
    var k = p < .12 ? 0 : p < .34 ? 1 : p < .5 ? 2 : p < .7 ? 3 : 4;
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
    ['Unity', 'When you break the multigenerational encoding, you can Be The Cause of better outcomes for your life, and pay it forward to the next generation.']
  ];
  var PH = ['Encode · past', 'Decode · present', 'Recode · future'];
  /* home: nine-panel journey, a panel opens on tap (Judy 12-09) */
  var dlg = $('#jrDlg'), jk = 0;
  function jrShow(k) {
    jk = (k + 9) % 9;
    $('#jrImg').src = ROOT + 'img/mm/mm-' + (jk + 1) + '.webp';
    $('#jrName').textContent = MM[jk][0]; $('#jrText').textContent = MM[jk][1];
    $('#jrK').textContent = PH[Math.floor(jk / 3)] + ' · Panel ' + (jk + 1);
    $('#jrLive').textContent = 'Panel ' + (jk + 1) + ': ' + MM[jk][0];
  }
  if (dlg && typeof dlg.showModal === 'function') {
    $$('.jr').forEach(function (b) { b.addEventListener('click', function () { jrShow(+b.getAttribute('data-k')); dlg.showModal(); }); });
    $('#jrPrev').addEventListener('click', function () { jrShow(jk - 1); });
    $('#jrNext').addEventListener('click', function () { jrShow(jk + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  } else $$('.jr').forEach(function (b) { b.addEventListener('click', function () { location.href = ROOT + 'mind-map/'; }); });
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
    var n = pages.length, L = $('.fb-left img', fb), R = $('.fb-right img', fb), leaf = $('.fb-leaf', fb), F = $('.fb-front img', leaf), B = $('.fb-back img', leaf), k = 0, running = false, fbSeen = false;
    var pg = function (i) { return i ? pages[(i - 1) % n] : COVER; };
    var set = function (img, src) { img.src = src; img.classList.toggle('is-cover', src === COVER); };
    set(L, pg(0)); set(R, pg(1));
    onScreen(fb, function (v) { if (v) pages.forEach(function (s) { new Image().src = s; }); }, '800px');
    if (!reduce) {
      var gap = 0;
      var turn = function () { if (leaf.classList.contains('is-turning')) return; set(F, pg(k + 1)); set(B, pg(k + 2)); set(R, pg(k + 3)); leaf.classList.add('is-on', 'is-turning'); };
      leaf.addEventListener('animationend', function () {
        k += 2; set(L, pg(k)); leaf.classList.remove('is-on', 'is-turning');
        if (running) { clearTimeout(gap); gap = setTimeout(function () { if (running) turn(); }, 2600); }
      });
      var start = 0;
      function fbGo() {
        if (fbSeen && !mPaused && !running) { running = true; clearTimeout(start); clearTimeout(gap); start = setTimeout(function () { if (running && !leaf.classList.contains('is-turning')) turn(); }, leaf.classList.contains('is-turning') ? 0 : 1200); }
        else if (!fbSeen || mPaused) { running = false; clearTimeout(start); clearTimeout(gap); }
      }
      onScreen(fb, function (v) { fbSeen = v; fbGo(); });
      mSubs.push(fbGo);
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

  window.addEventListener('resize', fxUpdate);
  onScroll();
})();

/* ---- v5: self-check, one question at a time. Buttons + answers kept here, so Back, reload or the same answer can never get stuck.
   Routing (Judy 12-02 email, "if the key element was apathy" -> narcissistic abuse; not sure -> bundle; flagged for her OK):
   3+ Not sure -> bundle; 4+ No -> narcissistic abuse; a 3/3 Yes-No tie -> bundle; otherwise -> childhood wounds. ---- */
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

/* ---- v6 (ported into v76 from v7.5): GA4 key events (Judy's GA shows zero key events). Fires ONLY if her gtag is on the page;
   this draft loads NO GA tag or ID, so the noindex draft never sends data to her property. ---- */
(function () {
  function ev(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var t = a.textContent || '', h = a.getAttribute('href') || '', out = /healingchildhoodwounds\.com|buy\.stripe\.com/.test(h);   // v79k: Stripe Payment Links replace the old checkout
    if (/\$9\.99/.test(t)) {
      ev('booklet_click', { link_url: a.href });
      if (out) ev('begin_checkout', { currency: 'USD', value: 9.99, items: [{ item_name: 'Frostbitten booklet' }] });
    } else if (/healing-programs-bundle/.test(h)) {
      ev('program_interest', { program: 'programs_bundle', price: 695 });
    } else if (/healingnarcissisticwounds\.com/.test(h) && /\$497/.test(t)) {
      ev('program_interest', { program: 'healing_narcissistic_abuse', price: 497 });
    } else if (/\$395/.test(t) || /healing-childhood-wounds-course|#offer|#program|program\//.test(h)) {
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
