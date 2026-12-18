/* PHC v5: count-ups, holiday countdown (her real Dec 31 deadline), clue picker. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // count-ups
  var counts = document.querySelectorAll('.count');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (!e.isIntersecting) return; io.unobserve(e.target);
      var el=e.target, to=+el.dataset.to, t0=performance.now();
      (function f(t){ var k=Math.min(1,(t-t0)/1400); el.textContent=Math.round(to*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(f); })(t0);
    }); }, {threshold:.6});
    counts.forEach(function(c){ c.textContent='0'; io.observe(c); });
  }
  // countdown
  var cd=document.querySelector('.cd');
  if (cd) {
    var end=new Date(cd.dataset.cd).getTime();
    var u=function(k){return cd.querySelector('[data-u="'+k+'"]');};
    var tick=function(){ var d=Math.max(0,end-Date.now());
      if (d===0){ cd.hidden=true; return; }
      u('d').textContent=Math.floor(d/864e5); u('h').textContent=String(Math.floor(d/36e5)%24).padStart(2,'0');
      u('m').textContent=String(Math.floor(d/6e4)%60).padStart(2,'0'); u('s').textContent=String(Math.floor(d/1e3)%60).padStart(2,'0'); };
    tick(); setInterval(tick,1000);
  }
  // clue picker
  var msg=document.querySelector('[data-clue-msg]');
  document.querySelectorAll('.clue').forEach(function(b){ b.addEventListener('click',function(){
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed')==='true'?'false':'true');
    var n=document.querySelectorAll('.clue[aria-pressed="true"]').length;
    msg.innerHTML = n===0 ? 'Symptoms don&rsquo;t lie. They are clues to your healing.'
      : '<b>'+n+' clue'+(n>1?'s':'')+'.</b> Symptoms don&rsquo;t lie. They are clues to your healing. Heal at the cause, not just the symptoms.';
  }); });
  // offer card line-draw uses the site .rv observer (.in class)
})();
