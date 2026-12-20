/* PHC v3: menu, header band, opening veil (from v79i), reveals, Mind Map page panel. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, ROOT = root.getAttribute('data-root') || '';
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* v4 $295 hook (Judy 12-17): the $295 pay link (Stripe since v13 is a separate priced button, because these buttons say 'Request a private session'), put it here and every [data-consult-pay] button on every page pays directly. */
  var CONSULT_PAY_URL = '';
  if (CONSULT_PAY_URL) $$('[data-consult-pay]').forEach(function (a) { a.href = CONSULT_PAY_URL; });

  /* menu */
  var toggle = $('#navToggle'), nav = $('#nav');
  if (toggle && nav) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); d.body.classList.toggle('menu-open', open);
      $('.sr-only', toggle).textContent = open ? 'Close menu' : 'Open menu';
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); } });
  }

  /* header: transparent over the home hero, plum band once you scroll */
  var hdr = $('#hdr');
  if (hdr && !d.body.classList.contains('sub')) {
    var onScroll = function () { hdr.classList.toggle('solid', window.scrollY > 40); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- v79i opening: unveil code (once per load, never with reduced motion or a #link) ---- */
  var veil = $('#veil');
  if (veil) {
    var unveil = function () { if (veil.parentNode) veil.remove(); root.classList.remove('veil-run'); };
    if (!root.classList.contains('veil-run')) unveil();
    else { veil.addEventListener('animationend', function (e) { if (e.animationName === 'vlout') unveil(); }); setTimeout(unveil, 4600);
      if (window.scrollY > 0) unveil(); else window.addEventListener('scroll', unveil, { once: true, passive: true }); }
  }

  /* block reveals + the mission orbs coming together (motion allowed only) */
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('fx');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('.rv, .mission').forEach(function (el) { io.observe(el); });
  }

  /* Mind Map page: nine panels, one opens at a time */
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
    nodes.forEach(function (n, i) { n.setAttribute('aria-pressed', i === cur); });
    $('#mmImg').src = ROOT + 'img/mm/mm-' + (cur + 1) + '.webp';
    $('#mmName').textContent = MM[cur][0]; $('#mmText').textContent = MM[cur][1];
    $('#mmPhase').textContent = PH[Math.floor(cur / 3)] + ' · Panel ' + (cur + 1);
  }
  if (panel) {
    nodes.forEach(function (n, i) { n.addEventListener('click', function () { show(i); if (window.innerWidth < 900) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); }); });
    $('#mmPrev').addEventListener('click', function () { show(cur - 1); });
    $('#mmNext').addEventListener('click', function () { show(cur + 1); });
    var h = parseInt((location.hash.match(/^#panel-(\d)$/) || [])[1], 10);
    show(h >= 1 && h <= 9 ? h - 1 : 0);
    /* v4: a link to #panel-N (the home story's "Open panel N") lands on that panel, phones too */
    if (h >= 1 && h <= 9) setTimeout(function () { panel.scrollIntoView({ block: window.innerWidth < 900 ? 'start' : 'center' }); }, 0);
  }
})();
