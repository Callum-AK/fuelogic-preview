/* Homepage intro control (animation itself is in css/intro.css).
   - Locks scrolling while the intro plays, then removes it from the page when it has faded.
   - Click, tap, any key or a scroll skips straight to the homepage.
   - Add ?intro=hold to the address to freeze on the finished pin (for checking the logo).
   - Arriving from the header menu's "Home" link, the Fuelogic logo or the breadcrumb "Home" link skips it entirely (flag set in js/site-search.js,
     read by the inline script in the homepage head, which adds .no-intro instead of .has-intro). */
(function () {
  'use strict';
  const intro = document.getElementById('intro');
  const root = document.documentElement;
  if (!intro) { root.classList.remove('has-intro', 'intro-lock'); return; }
  if (root.classList.contains('no-intro')) { intro.remove(); return; }   // came from the menu's "Home" link

  if (/[?&]intro=hold\b/.test(location.search)) {          // design check: stop on the full logo
    intro.querySelectorAll('*').forEach(el => { el.style.animationPlayState = 'paused'; });
    intro.style.animation = 'none';
    intro.querySelector('.intro-stage').style.animation = 'none';
    intro.querySelectorAll('.ring, .thumb').forEach(el => { el.style.animation = 'none'; el.style.strokeDashoffset = 0; });
    intro.querySelectorAll('.thumb-tip').forEach(el => { el.style.animation = 'none'; el.style.opacity = 1; });
    intro.querySelectorAll('.hand, .pin-hands, .intro-pin').forEach(el => { el.style.animation = 'none'; });
    return;
  }

  let done = false;
  const finish = (forced) => {
    if (done) return; done = true;
    if (forced === true) root.classList.add('intro-done');   // safety net: show the page straight away
    root.classList.remove('intro-lock');
    intro.remove();
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.removeEventListener(ev, skip, true));
  };
  const skip = () => {
    if (done || intro.classList.contains('is-skipped')) return;
    intro.classList.add('is-skipped');
    root.classList.add('intro-skipped');
    setTimeout(() => finish(true), 400);                     // the quick fade takes 0.3s
  };
  intro.addEventListener('animationend', e => { if (e.target === intro && e.animationName === 'introOut') finish(); });
  ['click', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.addEventListener(ev, skip, { capture: true, passive: true }));
  // Timers as well as the animation event: browsers only fire animation events on drawn frames,
  // so a backgrounded tab could otherwise leave the intro (or a hidden page) in place.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => finish(true), reduced ? 1400 : 3900);     // natural end (page fade-in done by 3.85s)
  // Always drop the page-in animation once it has run: a held transform on the header traps the fixed
  // phone menu panel inside the header (the menu opened as a 41px strip with only the search box).
  setTimeout(() => root.classList.add('intro-done'), reduced ? 1400 : 3900);
  // Once the intro starts fading (2.9s), let clicks through to the page, so the banner's
  // "Request Your Free Analysis" button works straight away instead of only skipping the intro.
  setTimeout(() => {
    if (done) return;
    intro.style.pointerEvents = 'none';
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.removeEventListener(ev, skip, true));
  }, reduced ? 900 : 2900);
})();
