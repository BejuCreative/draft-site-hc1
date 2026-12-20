/* v79f: free-chapter email capture. Posts ONE row to public.site_leads (Supabase REST) with the project's PUBLIC anon key
   (public by design: row-level security lets the browser INSERT only; see sql/site_leads.sql). Same values as the CRM's config.js.
   Honest by design: success text appears only after the server said yes; a failed or offline send says so and gives the phone line. */
(function () {
  'use strict';
  var ENDPOINT = 'https://zfnpvcrnujxlycmqukqs.supabase.co/rest/v1/site_leads';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmbnB2Y3JudWp4bHljbXF1a3FzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIzMjMyNzgsImV4cCI6MjEwNzg5OTI3OH0.1MT1RtPT_REhVtekoLRga_BRvlxZnWSzwUF-Z_S314Y';
  var SITE = 'hcw', PHONE = '310-651-7644';
  var RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

  [].forEach.call(document.querySelectorAll('form[data-lead-form]'), function (f) {
    var kind = f.getAttribute('data-lead-form'), em = f.elements.email, hp = f.elements.website,
        btn = f.querySelector('button[type=submit]'), note = f.querySelector('.form-note'),
        ok = f.parentNode.querySelector('[data-lead-ok]'), call = f.parentNode.querySelector('.lead-call'),
        label = btn.textContent, busy = false, base = note.textContent;

    function say(msg, isErr) {                             /* one live region: alert while an error, status otherwise */
      note.setAttribute('role', isErr ? 'alert' : 'status'); note.setAttribute('aria-live', isErr ? 'assertive' : 'polite');
      note.textContent = msg; note.classList.toggle('is-error', !!isErr);
    }
    function done(text) { if (window.phcDone && text !== 'Thank you.') return window.phcDone(f, ok, function () { show(text); }); show(text); }
    function show(text) { f.hidden = true; if (call) call.hidden = true; ok.textContent = text; ok.hidden = false; ok.focus({ preventScroll: true }); }
    function fail(msg) { busy = false; btn.removeAttribute('aria-disabled'); btn.textContent = label; f.removeAttribute('aria-busy'); say(msg, true); em.focus({ preventScroll: true }); }

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;                                   /* double-submit lock */
      var v = em.value.trim();
      em.removeAttribute('aria-invalid');
      if (!v || v.length > 254 || !RE.test(v)) {
        em.setAttribute('aria-invalid', 'true');
        say('Please check your email address.', true);
        em.focus({ preventScroll: true });
        return;
      }
      if (hp && hp.value) {                               /* honeypot: a bot filled the hidden field. Look done, send nothing. */
        done('Thank you.'); return;
      }
      busy = true; btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Sending…'; f.setAttribute('aria-busy', 'true');
      say('Sending…', false);
      var ref = '';                                       /* origin + path only: a query string can carry tokens or personal data */
      try { var ru = new URL(document.referrer); ref = (ru.origin + ru.pathname).slice(0, 300); } catch (x) { ref = ''; }
      var body = JSON.stringify({ site: SITE, form: kind, email: v, page: location.pathname.slice(0, 300),
        referrer: ref, consent: true, user_agent: (navigator.userAgent || '').slice(0, 300) });
      var ctl = window.AbortController ? new AbortController() : null, timer = ctl && setTimeout(function () { ctl.abort(); }, 15000);
      fetch(ENDPOINT, { method: 'POST', signal: ctl ? ctl.signal : undefined,
        headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY, Prefer: 'return=minimal' },
        body: body })
        .then(function (r) {
          clearTimeout(timer);
          if (r.status !== 201 && r.status !== 409) throw new Error('http ' + r.status);   /* 201 = saved (a repeat address is kept as one row, its request counter is bumped, and the API still answers 201); 409 = a rare race of two identical sends, already on the list. Nothing else counts (not 200 HTML from a proxy, not 401, not 429) */
          done('Thank you. Dr. Judy’s team will email your free ' + (kind === 'intro' ? 'intro' : 'chapter') + ' to ' + v + ' shortly.');
        })
        .catch(function () {
          clearTimeout(timer);
          fail('Sorry, we could not send that just now. Please try again, or call ' + PHONE + '.');
        });
    });
    em.addEventListener('input', function () { if (em.getAttribute('aria-invalid')) { em.removeAttribute('aria-invalid'); say(base, false); } });
  });
})();
