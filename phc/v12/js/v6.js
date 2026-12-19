/* PHC v6: holiday days-left line (her real Dec 31 deadline, no ticking seconds) and the clue picker. */
(function () {
  var cd = document.querySelector('.cd6');
  if (cd) {
    var days = Math.ceil((new Date(cd.dataset.cd).getTime() - Date.now()) / 864e5);
    if (days > 0) { cd.textContent = days === 1 ? 'Last day.' : days + ' days left.'; cd.hidden = false; }
  }
  var msg = document.querySelector('[data-clue-msg]');
  document.querySelectorAll('.clue').forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      var n = document.querySelectorAll('.clue[aria-pressed="true"]').length;
      msg.innerHTML = n === 0 ? 'Symptoms don&rsquo;t lie. They are clues to your healing.'
        : '<b>' + n + ' clue' + (n > 1 ? 's' : '') + '.</b> Symptoms don&rsquo;t lie. They are clues to your healing. Heal at the cause, not just the symptoms.';
    });
  });
})();
