/* v12 (12-19): micro-interactions. Every effect runs only with motion allowed (html.zoom).
   Hover + tilt need a fine pointer. No new content: only how existing parts move. */
(function () {
  'use strict';
  var d = document, H = d.documentElement;
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  var motion = H.classList.contains('zoom');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Text swap on the main buttons: the label rolls up, the same label rolls in.
        The copy is aria-hidden, so the button's name stays the same. */
  if (fine) $$('a.btn-cta').forEach(function (b) {
    if (b.children.length || !b.textContent.trim() || b.textContent.trim().length > 30) return;
    var t = b.textContent.trim();
    b.textContent = '';
    var w = d.createElement('span'); w.className = 'sw';
    var a = d.createElement('span'); a.className = 'sw-a'; a.textContent = t;
    var c = d.createElement('span'); c.className = 'sw-b'; c.textContent = t; c.setAttribute('aria-hidden', 'true');
    w.appendChild(a); w.appendChild(c); b.appendChild(w);
  });

  /* 2. Number pop-in: credentials and the $295 price pop as they enter the screen */
  var pops = $$('.j11-cred b[data-count], .o11-price');
  if (motion && 'IntersectionObserver' in window) {
    pops.forEach(function (el) { el.classList.add('np'); });
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.closest('.j11-cred') ? $$('.j11-cred b[data-count]') : [el];
        el.style.animationDelay = (sib.indexOf(el) * 0.1) + 's';
        el.classList.add('np-in'); pio.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    pops.forEach(function (el) { pio.observe(el); });
  }

  /* 3. Form: shake on a wrong email. leads.js marks the note .is-error */
  $$('form[data-lead-form]').forEach(function (f) {
    var note = f.querySelector('.form-note'), row = f.querySelector('.lead-row');
    if (!note || !row) return;
    new MutationObserver(function () {
      if (!note.classList.contains('is-error') || !motion) return;
      row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
    }).observe(note, { attributes: true, attributeFilter: ['class'] });
    row.addEventListener('animationend', function () { row.classList.remove('shake'); });
    f.addEventListener('submit', function () { setTimeout(function () {
      if (motion && note.classList.contains('is-error') && !row.classList.contains('shake')) { void row.offsetWidth; row.classList.add('shake'); }
    }, 0); });
  });

  /* 4. Form success (called by leads.js ONLY after the server answered 201/409):
        the typed email dissolves, then the thank-you appears with a drawn check and a small burst. */
  var CHECK = '<svg class="ok-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l7.5 7.5L37 19"/></svg>';
  window.phcDone = function (f, ok, show) {
    function finish() {
      show();
      ok.insertAdjacentHTML('afterbegin', CHECK);
      ok.classList.add('ok-in');
      if (motion) burst(ok.querySelector('.ok-check'));
    }
    if (!motion) return finish();
    f.classList.add('dissolve');
    setTimeout(finish, 380);
  };
  var COLORS = ['#2F5D40', '#C8D95A', '#E4E07A', '#8FB07A', '#14251C'];
  function burst(from) {
    if (!from || !Element.prototype.animate) return;
    var r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var layer = d.createElement('div'); layer.className = 'cf'; layer.setAttribute('aria-hidden', 'true');
    d.body.appendChild(layer);
    for (var i = 0; i < 14; i++) {
      var p = d.createElement('i'), ang = Math.random() * Math.PI * 2, dist = 36 + Math.random() * 50;
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = COLORS[i % COLORS.length];
      if (i % 3 === 0) p.style.borderRadius = '50%';
      layer.appendChild(p);
      p.animate([
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + Math.cos(ang) * dist + 'px), calc(-50% + ' + (Math.sin(ang) * dist + 20) + 'px)) scale(1) rotate(' + (Math.random() * 540 - 270) + 'deg)', opacity: 0 }
      ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
    }
    setTimeout(function () { layer.remove(); }, 1500);
  }

  /* 5. Skeleton then reveal: a YouTube player is a real wait, so it shows a shimmer until the frame loads */
  $$('.v11-play').forEach(function (b) {
    var li = b.parentNode;
    b.addEventListener('click', function () {
      setTimeout(function () {
        var fr = li.querySelector('iframe'); if (!fr) return;
        li.classList.add('sk-wait');
        var done = function () { if (!li.classList.contains('sk-wait')) return; li.classList.remove('sk-wait'); li.classList.add('sk-in'); };
        fr.addEventListener('load', done, { once: true });
        setTimeout(done, 5000);
      }, 0);
    });
  });

  /* 6. FAQ: smooth open and close (the plus already turns into a cross). Native <details> keyboard use is kept. */
  if (motion && Element.prototype.animate) {
    $$('details.f11').forEach(function (det) {
      var sum = det.querySelector('summary'), anim = null, closing = false;
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        if (anim) anim.cancel();
        var start = det.offsetHeight;
        det.style.overflow = 'hidden';
        if (!det.open || closing) {
          closing = false; det.classList.remove('closing');
          det.open = true;
          var end = det.offsetHeight;
          anim = det.animate({ height: [start + 'px', end + 'px'] }, { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
          var p = det.querySelector('p'); if (p) p.animate({ opacity: [0, 1], transform: ['translateY(-8px)', 'none'] }, { duration: 380, easing: 'ease-out' });
        } else {
          closing = true; det.classList.add('closing');
          anim = det.animate({ height: [start + 'px', sum.offsetHeight + 'px'] }, { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)' });
          anim.onfinish = function () { if (closing) { det.open = false; closing = false; det.classList.remove('closing'); } };
        }
        anim.addEventListener('finish', function () { det.style.overflow = ''; anim = null; });
      });
    });
  }

  /* 7. 3D tilt: the book cover and the video cards follow the pointer (desktop only) */
  if (motion && fine) {
    $$('.k11-also img, .v11-play').forEach(function (el) {
      el.classList.add('t3d');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
        el.style.setProperty('--gx', ((px + .5) * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', ((py + .5) * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }
})();
