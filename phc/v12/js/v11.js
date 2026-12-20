/* PHC v11 (Simas 12-19 round 4): zoom per section, scroll effects, video facades. No pinned story. */
(function () {
  'use strict';
  window.__v11 = 1;
  var d = document, root = d.documentElement, motion = root.classList.contains('zoom');
  function $$(s) { return [].slice.call(d.querySelectorAll(s)); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  /* YouTube: click-to-load facade (no third-party frames until asked) */
  $$('.v11-play').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = d.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.title = b.getAttribute('aria-label').replace('Play video: ', '');
      f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
      b.parentNode.replaceChild(f, b);
    });
  });

  /* reveal + count-ups */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; var t = e.target; t.classList.add('in'); io.unobserve(t);
      if (t.hasAttribute('data-count') && motion) {
        var n = +t.getAttribute('data-count'), t0 = performance.now();
        (function step(now) { var k = clamp((now - t0) / 1400); t.textContent = Math.round(n * ease(k)); if (k < 1) requestAnimationFrame(step); })(t0);
      }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('[data-count], .j11-bento, .w11-ladder, .m11-edr, .j11-cred, .r11-list, .k11-shelf, .z11, .o11-card, .s11-also, .a11, .h11').forEach(function (el) { io.observe(el); });

  if (!motion) return;

  var cz = $$('[data-cz]'), hx = $$('[data-hx]'), bands = $$('[data-band]'), logo = d.querySelector('.h11-logo');
  var vw, vh, lastY = scrollY, vel = 0, ticking = false;
  function size() { vw = innerWidth; vh = innerHeight; }
  function frame() {
    ticking = false;
    var y = scrollY; vel += ((y - lastY) - vel) * .2; lastY = y;
    cz.forEach(function (el) {
      var r = el.getBoundingClientRect(), span = r.height - vh;
      if (r.bottom < -50 || r.top > vh + 50) return;
      var p = clamp((vh * .35 - r.top) / (span * .75 + vh * .35)), pa = clamp((vh - r.top) / vh), e = ease(p);
      var r0 = Math.min(vw, vh) * (vw < 760 ? .42 : .36), r1 = Math.hypot(vw, vh) * .62;
      el.style.setProperty('--cr', (r0 + (r1 - r0) * e).toFixed(1) + 'px');
      el.style.setProperty('--p', e.toFixed(3));
      el.style.setProperty('--pa', pa.toFixed(3));
      el.classList.toggle('open', e > .55);
    });
    hx.forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      var k = (r.top + r.height / 2 - vh / 2) / vh;   /* -1..1 across the screen */
      el.style.transform = 'translate3d(' + (k * 22 * +el.getAttribute('data-hx') - 8) + '%,0,0)';
    });
    var sk = Math.max(-8, Math.min(8, vel * .25));
    bands.forEach(function (b) { b.style.setProperty('--sk', sk.toFixed(2) + 'deg'); });
    if (logo && y < vh * 1.2) logo.style.setProperty('--s', (y / vh).toFixed(3));
    if (Math.abs(vel) > .05) req();
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  size(); frame();
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', function () { size(); req(); });

  /* hero logo leans toward the pointer (desktop) */
  var art = d.querySelector('.h11-art');
  if (art && matchMedia('(pointer:fine)').matches) art.addEventListener('pointermove', function (ev) {
    var b = art.getBoundingClientRect();
    art.style.setProperty('--mx', ((ev.clientX - b.left) / b.width - .5).toFixed(3));
    art.style.setProperty('--my', ((ev.clientY - b.top) / b.height - .5).toFixed(3));
  });
})();
