/* Fuelogic — Site Locator banner: the animated UK map (drawing, roads and traffic are CSS/SVG in css/site-locator.css).
   This script: drops the fuel-station pins in a wave spreading out from Fuelogic HQ (Braintree), then every couple of
   seconds a station pulses and shows its town; hovering (or tapping) a station shows its name, and clicking one jumps to
   the real locator map (#locator). Animation pauses while the banner is off screen. Reduced motion: map shown finished,
   no traffic or pulses; hover labels still work. */
(function () {
  'use strict';
  const map = document.getElementById('sl-uk');
  if (!map) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = map.querySelector('.sl-uk-svg');
  const tip = map.querySelector('.sl-uk-tip');
  const stations = [...map.querySelectorAll('.sl-stn')];
  const hq = map.querySelector('.sl-stn.is-hq') || stations[0];
  const at = el => [parseFloat(el.style.left), parseFloat(el.style.top) * 1.5];   // % → same units both ways (map is 2:3)

  // Drop-in wave from HQ: nearer stations land first
  const [hx, hy] = at(hq);
  stations.forEach(st => {
    const [x, y] = at(st);
    st.style.setProperty('--d', Math.round(2300 + Math.hypot(x - hx, y - hy) * 14) + 'ms');
  });
  map.classList.add('js');

  // Labels
  let hideTimer = 0, userUntil = 0, current = null;
  function show(st, ms, fromUser) {
    if (!fromUser && performance.now() < userUntil) return;
    if (fromUser) userUntil = performance.now() + 3000;
    clearTimeout(hideTimer);
    if (current) current.classList.remove('is-hot');
    current = st; st.classList.add('is-hot');
    tip.textContent = st.dataset.name;
    const w = map.clientWidth, px = parseFloat(st.style.left) / 100 * w, py = parseFloat(st.style.top) / 100 * map.clientHeight;
    tip.classList.add('is-on');
    const tw = tip.offsetWidth, left = Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, px));
    tip.style.left = left + 'px';
    tip.style.top = (py - st.offsetHeight - 8) + 'px';
    tip.style.setProperty('--ax', (px - left + tw / 2) + 'px');
    if (ms) hideTimer = setTimeout(hide, ms);
  }
  function hide() { tip.classList.remove('is-on'); if (current) current.classList.remove('is-hot'); current = null; }
  function pulse(st) { st.classList.remove('is-ping'); void st.offsetWidth; st.classList.add('is-ping'); }

  stations.forEach(st => {
    st.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { pulse(st); show(st, 0, true); } });
    st.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { userUntil = 0; hideTimer = setTimeout(hide, 200); } });
    st.addEventListener('click', () => {
      pulse(st); show(st, 1800, true);
      const target = document.getElementById('locator');
      if (target) setTimeout(() => target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), 350);
    });
  });

  if (reduced) { if (svg.pauseAnimations) { svg.pauseAnimations(); svg.setCurrentTime && svg.setCurrentTime(0); } return; }

  // A station pulses and shows its town every couple of seconds (never the same one twice running)
  let timer = 0, last = null, onScreen = true;
  function tick() {
    let st; do { st = stations[Math.floor(Math.random() * stations.length)]; } while (st === last && stations.length > 1);
    last = st; pulse(st); show(st, 1700, false);
    timer = setTimeout(tick, 2300);
  }
  const startCycle = () => { clearTimeout(timer); if (onScreen && !document.hidden) timer = setTimeout(tick, 900); };
  const stopCycle = () => clearTimeout(timer);
  setTimeout(() => {                          // begin once the pins have landed
    startCycle();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(en => {
        onScreen = en[0].isIntersecting;
        if (onScreen) { svg.unpauseAnimations && svg.unpauseAnimations(); startCycle(); } else { svg.pauseAnimations && svg.pauseAnimations(); stopCycle(); }
      }).observe(map);
    }
    document.addEventListener('visibilitychange', () => { document.hidden ? stopCycle() : startCycle(); });
  }, 4200);
})();
