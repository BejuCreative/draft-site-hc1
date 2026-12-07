/* Psychological Healing Center v1 — BEJU draft. No network calls: the request form is a placeholder until it is wired. */
(function () {
  'use strict';

  /* ---- config: ONE switch for the phone, same as HCW v5 ---- */
  var SHOW_PHONE = false;              // stays off until the founders say so (BRIEF section 0, rule 2)
  var PUBLIC_PHONE = '310-651-7644';   // the only number that may ever go here

  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  /* ---- phone flag ---- */
  if (SHOW_PHONE) {
    $$('[data-phone]').forEach(function (el) {
      el.hidden = false;
      var a = el.tagName === 'A' ? el : $('a', el);
      if (a) { a.href = 'tel:+1' + PUBLIC_PHONE.replace(/\D/g, ''); a.textContent = 'Call ' + PUBLIC_PHONE; }
    });
  }

  /* ---- header + nav ---- */
  var header = $('#siteHeader'), toggle = $('#navToggle');
  function setHH() { root.style.setProperty('--hh', header.offsetHeight + 'px'); }
  setHH(); window.addEventListener('resize', setHH);
  function closeNav() { root.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function () { var open = root.classList.toggle('nav-open'); toggle.setAttribute('aria-expanded', open); setHH(); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', closeNav); });
  window.addEventListener('scroll', function () { root.classList.toggle('is-scrolled', window.scrollY > 40); }, { passive: true });

  /* logo on home goes to the top, and closes the menu (HCW 12-05 / 12-06 fixes) */
  $$('a.brand[href="#top"], a.foot-brand[href="#top"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); closeNav();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', location.pathname);
    });
  });

  /* ---- reveal on scroll ---- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else $$('.rv').forEach(function (el) { el.classList.add('in'); });

  /* ---- request form: check the two required fields, then show the thank-you. Nothing is sent. ---- */
  $$('form[data-form="request"]').forEach(function (f) {
    var note = $('.form-note', f), done = f.parentNode.querySelector('.req-done');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[required]', f).filter(function (i) {
        var v = i.value.trim();
        return !v || (i.type === 'tel' && v.replace(/\D/g, '').length < 7);
      });
      var em = $('input[type=email]', f);
      if (em && em.value.trim() && !/^\S+@\S+\.\S+$/.test(em.value.trim())) bad.push(em);
      $$('input, textarea', f).forEach(function (i) { i.removeAttribute('aria-invalid'); });
      if (bad.length) {
        bad.forEach(function (i) { i.setAttribute('aria-invalid', 'true'); });
        note.classList.add('is-error');
        note.textContent = bad[0].type === 'email' ? 'Please check your email address.' : 'Please add your name and a phone number we can reach you on.';
        bad[0].focus({ preventScroll: true });
        note.scrollIntoView({ block: 'center', behavior: 'auto' });  /* message + first field both on screen */
        return;
      }
      /* not wired yet: placeholder, nothing is sent */
      f.hidden = true;
      if (done) { done.hidden = false; done.focus(); }
    });
  });

  /* ---- sticky phone CTA: hidden on screen one and over the footer ---- */
  var s = $('#stickyCta'), ft = $('.footer');
  if (s && ft && 'IntersectionObserver' in window) {
    root.classList.add('has-sticky');
    var overFoot = false;
    var overForm = false;
    var upd = function () { s.classList.toggle('off', overFoot || overForm || window.scrollY < window.innerHeight * .6); };
    new IntersectionObserver(function (es) { overFoot = es[0].isIntersecting; upd(); }).observe(ft);
    /* never sit on top of a request form: a tap would leave the page and lose what they typed (review 12-07) */
    var boxes = $$('.req-box'), vis = boxes.map(function () { return false; });
    boxes.forEach(function (bx, i) { new IntersectionObserver(function (es) { vis[i] = es[0].isIntersecting; overForm = vis.indexOf(true) > -1; upd(); }).observe(bx); });
    $$('.req-box input, .req-box textarea').forEach(function (i) { i.addEventListener('focus', function () { overForm = true; upd(); }); });
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }
})();
