/* PHC v9 (12-19): same camera, the circles hold her 3 offers; at the end the logo stays and its centre lights up.
   PHC v4: the logo story. Scroll drives one camera over her 3-circle logo:
   hero -> zoom into Encode (past) -> out -> Decode (present) -> out -> Recode (future) -> out, logo leaves, cream page.
   Hand-rolled: one passive scroll listener writes a target, one rAF loop eases toward it and writes transform/opacity only.
   html.zoom is set in <head> only when motion is allowed; without it the same markup is stacked static cards. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;

  var story = d.querySelector('.story'), bar = d.getElementById('ctaBar');
  if (!story) return;
  var stage = story.querySelector('.st-stage'), cam = story.querySelector('.st-cam'), fill = story.querySelector('.st-fill'),
      cream = story.querySelector('.st-cream'), labels = story.querySelector('.st-labels'), core = story.querySelector('.st-core'),
      focus = { t: story.querySelector('.st-f-t'), l: story.querySelector('.st-f-l'), r: story.querySelector('.st-f-r') };
  var zoom = root.classList.contains('zoom');

  /* phone CTA bar: appears once the story is behind you (never over the zoom text) */
  function barCheck(y, end) { if (bar) bar.classList.toggle('on', y > end); }
  if (!zoom) {
    var onS = function () { barCheck(window.scrollY, story.offsetTop + story.offsetHeight - window.innerHeight * 0.5); };
    onS(); window.addEventListener('scroll', onS, { passive: true });
    return;
  }

  /* ---- geometry (viewBox units): circle centres, logo centre ---- */
  var C = { t: [135, 95], l: [88, 176], r: [182, 176] }, C0 = [135, 135], R = 92;
  var COL = { t: '#EAEECF', l: '#D3DDC0', r: '#1F3D2B' }   /* v9: pale lime, sage, deep forest (the premium circle goes dark) */, ORDER = ['t', 'l', 'r'];

  /* ---- timeline in units (1 unit = half a screen of scroll) ---- */
  var HERO = 3.3, BLOCK = 6.75, ZIN = 1.4, ZOUT0 = 5.65,   /* v10: title + 3 beats per circle */ END = HERO + 3 * BLOCK, TOTAL = END + 2.6;
  var steps = [];   // {el, a, b, f, axis}: fully on between a and b, fades over f on each side
  function add(el, a, b, f, axis) { steps.push({ el: el, a: a, b: b, f: f, axis: axis, last: -1 }); }
  /* windows never overlap: the outgoing step is gone before the next one starts */
  add(story.querySelector('.st-a'), -9, 0.75, 0.25, 'y');
  add(story.querySelector('.st-b'), 1.3, 1.95, 0.25, 'y');
  add(story.querySelector('.st-c'), 2.5, 3.0, 0.25, 'y');
  [].forEach.call(story.querySelectorAll('.st-circle'), function (art, i) {
    var s = HERO + i * BLOCK, kids = art.querySelectorAll('.st-step');
    add(kids[0], s + 0.85, s + 2.2, 0.15, 'x');   /* v10: arrives while the zoom is still filling the screen */
    for (var j = 1; j < kids.length; j++) add(kids[j], s + 2.5 + (j - 1) * 1.1, s + 3.3 + (j - 1) * 1.1 + (j === kids.length - 1 ? 0.55 : 0), 0.15, 'x');   /* the last beat rides the zoom-out */   /* fades meet exactly: never two scenes at once */
  });
  add(story.querySelector('.st-end'), END + 0.5, 99, 0.3, 'y');

  var W, H, HDR, S, k, CY, Z, unit, top0, target = 0, cur = 0, raf = 0, lastT = 0;

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    HDR = parseFloat(getComputedStyle(root).getPropertyValue('--hdr')) || 76;
    var ha = story.querySelector('.st-a'), cs = getComputedStyle(ha),
        zone = Math.max(ha.querySelector('.st-top').offsetHeight + parseFloat(cs.paddingTop), ha.querySelector('.st-bot').offsetHeight + parseFloat(cs.paddingBottom) + 24);
    S = Math.max(140, Math.min(W * (W < 700 ? 0.8 : 0.62), (H - HDR) * 0.44, 460, H - HDR - 2 * zone - 16));
    k = S / 286; CY = HDR + (H - HDR) / 2;
    Z = 1.12 * Math.hypot(W / 2, Math.max(CY, H - CY)) / (R * k);
    stage.style.setProperty('--s', S.toFixed(1) + 'px');
    stage.style.setProperty('--cy', CY.toFixed(1) + 'px');
    stage.style.setProperty('--cd', Math.ceil(2.1 * Math.hypot(W / 2, Math.max(CY, H - CY))) + 'px');
    unit = H * 0.5;
    story.style.height = Math.round(TOTAL * unit + H) + 'px';
    top0 = story.getBoundingClientRect().top + window.scrollY;
  }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function read() {
    var y = window.scrollY;
    target = (y - top0) / unit;
    barCheck(y, top0 + unit * 1.0);
    if (!raf) { lastT = 0; raf = requestAnimationFrame(tick); }
  }

  /* camera at unit u: which circle, how far in (e 0..1) */
  function camAt(u) {
    var z0 = 1 + 0.06 * clamp(u / HERO);
    if (u < HERO) return { c: null, e: 0, z0: z0 };
    if (u >= END) return { c: null, e: 0, z0: z0, out: clamp((u - END) / 1.2) };
    var i = Math.floor((u - HERO) / BLOCK), t = u - HERO - i * BLOCK, c = ORDER[i];
    var e = t < ZIN ? ease(t / ZIN) : t < ZOUT0 ? 1 : ease(1 - clamp((t - ZOUT0) / (BLOCK - ZOUT0)));
    return { c: c, e: e, z0: z0, f: t < ZIN ? clamp(t / 0.6) : t < ZOUT0 ? 1 : clamp(1 - (t - ZOUT0 - 0.6) / 0.4) };
  }

  var lastCore = -1, lastCam = '', lastFill = '', lastLab = -1, lastFoc = { t: -1, l: -1, r: -1 }, lastCream = -1;
  function render(u) {
    var s = camAt(u), z = s.z0, tx = 0, ty = 0, camOp = 1, fillOn = false;
    if (s.c) {
      var d0x = (C[s.c][0] - C0[0]) * k, d0y = (C[s.c][1] - C0[1]) * k;
      z = s.z0 * Math.pow(Z / s.z0, s.e);
      tx = d0x * s.z0 * (1 - s.e) - d0x * z; ty = d0y * s.z0 * (1 - s.e) - d0y * z;
      if (s.e > 0.997) { fillOn = true; camOp = 0; }
    }
    if (s.out != null) { z = s.z0 * (1 + 0.05 * ease(s.out)); }   /* v9: the logo stays; its centre lights up instead */
    var tr = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')|' + camOp.toFixed(3);
    if (tr !== lastCam) { lastCam = tr; var p = tr.split('|'); cam.style.transform = p[0]; cam.style.opacity = p[1]; }
    var fk = fillOn ? s.c : '';
    if (fk !== lastFill) { lastFill = fk; if (fk) fill.style.backgroundColor = COL[fk]; fill.style.opacity = fk ? 1 : 0; }
    var din = s.c && s.e > 0.75 ? s.c : ''; if (din !== stage._din) { stage._din = din; stage.setAttribute('data-in', din); }
    ORDER.forEach(function (c) { var o = s.c === c ? +s.f.toFixed(3) : 0; if (o !== lastFoc[c]) { lastFoc[c] = o; focus[c].style.opacity = o; } });
    var lab = +(u < HERO ? clamp((u - 2.3) / 0.4) : s.c ? clamp(1 - s.e * 4) : 1).toFixed(3);
    if (lab !== lastLab) { lastLab = lab; labels.style.opacity = lab; }
    var cr = 0;
    var co = +(u < END ? 0 : ease(clamp((u - END) / 0.9))).toFixed(3);
    if (co !== lastCore && core) { lastCore = co; core.style.opacity = co; root.classList.toggle('st-lit', co > 0.5); }
    if (cr !== lastCream) { lastCream = cr; cream.style.transform = 'scale(' + cr + ')'; }
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i], o, off;
      if (u < st.a - st.f || u > st.b + st.f) { o = 0; off = u < st.a ? 1 : -1; }
      else if (u < st.a) { o = (u - st.a + st.f) / st.f; off = 1 - o; }
      else if (u > st.b) { o = 1 - (u - st.b) / st.f; off = -(1 - o); }
      else { o = 1; off = 0; }
      o = +ease(o).toFixed(3);
      var key = o + '|' + off.toFixed(3);
      if (key === st.last) continue;
      st.last = key;
      var dist = st.axis === 'x' ? Math.min(90, W * 0.08) : 36;
      st.el.style.opacity = o;
      st.el.style.transform = o >= 1 ? 'none' : st.axis === 'x' ? 'translate3d(' + (off * dist).toFixed(1) + 'px,0,0)' : 'translate3d(0,' + (off * dist).toFixed(1) + 'px,0)';
      st.el.classList.toggle('on', o > 0.6);
    }
  }

  function tick(now) {
    var dt = lastT ? Math.min(64, now - lastT) : 16; lastT = now;
    var diff = target - cur;
    cur = Math.abs(diff) > 4 || Math.abs(diff) < 0.0008 ? target : cur + diff * (1 - Math.exp(-dt / 95));
    render(cur);
    raf = cur === target ? 0 : requestAnimationFrame(tick);
  }

  /* keyboard: a link inside a hidden step scrolls the page to that step */
  story.addEventListener('focusin', function (e) {
    for (var i = 0; i < steps.length; i++) if (steps[i].el.contains(e.target)) {
      var mid = Math.max(0, Math.min((steps[i].a + Math.min(steps[i].b, TOTAL)) / 2, TOTAL));
      if (Math.abs(cur - mid) > 0.2) { window.scrollTo(0, top0 + mid * unit); target = cur = mid; render(cur); }
      return;
    }
  });

  var lastW = 0;
  function onResize() { var w = window.innerWidth; measure(); lastCam = ''; lastFill = '-'; if (w !== lastW) { lastW = w; steps.forEach(function (s) { s.last = -1; }); } read(); cur = target; render(cur); }
  onResize();
  window.addEventListener('scroll', read, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', function () { measure(); read(); });
})();
