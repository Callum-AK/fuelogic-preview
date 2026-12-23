/* Greener Fuels intro control (animation itself is in css/eco-intro.css).
   - Locks scrolling while the seedling grows, then removes the overlay when it has faded.
   - Click, tap, any key or a scroll skips straight to the page.
   - Add ?intro=hold to the address to freeze on the finished seedling (for checking the design).
   The overlay keeps id="intro" so js/motion.js waits for it before the banner copy rises in. */
(function () {
  'use strict';
  const intro = document.getElementById('intro');
  const root = document.documentElement;
  if (!intro) { root.classList.remove('has-eco-intro', 'eco-lock'); return; }

  if (/[?&]intro=hold\b/.test(location.search)) {
    intro.querySelectorAll('*').forEach(el => { el.style.animation = 'none'; });
    intro.style.animation = 'none';
    intro.querySelectorAll('.draw').forEach(el => { el.style.strokeDashoffset = 0; });
    intro.querySelectorAll('.seed, .leaf').forEach(el => { el.style.transform = 'none'; });
    intro.querySelectorAll('.ring').forEach(el => { el.style.transform = 'rotate(-90deg)'; });
    intro.querySelectorAll('.eco-words, .eco-glow').forEach(el => { el.style.opacity = 1; });
    intro.querySelectorAll('.eco-float, .eco-ripple').forEach(el => { el.style.display = 'none'; });
    return;
  }

  let done = false;
  const finish = (forced) => {
    if (done) return; done = true;
    if (forced === true) root.classList.add('eco-done');      // safety net: show the page straight away
    root.classList.remove('eco-lock');
    intro.remove();
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.removeEventListener(ev, skip, true));
  };
  const skip = () => {
    if (done || intro.classList.contains('is-skipped')) return;
    intro.classList.add('is-skipped');
    root.classList.add('eco-skipped');
    setTimeout(() => finish(true), 400);
  };
  intro.addEventListener('animationend', e => { if (e.target === intro && e.animationName === 'ecoOut') finish(); });
  ['click', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.addEventListener(ev, skip, { capture: true, passive: true }));
  // Timers as well, because animation events only fire on drawn frames (a background tab would stall).
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => finish(true), reduced ? 1400 : 3750);
  // Once the page has faded in (2.8s + 0.9s), drop the page-in animation so nothing keeps a transform
  // (a held transform on an ancestor traps position:fixed children such as menus and pop-ups).
  setTimeout(() => root.classList.add('eco-done'), reduced ? 1400 : 3800);
})();
