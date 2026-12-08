/* Fuelogic — banner photo slideshow (Bulk Fuels, HVO, GTL and Carbon Offsetting pages).
   Each photo drifts slowly (a gentle zoom-and-pan, a different direction for each photo) and keeps moving
   while the next one fades in over the top of it, so the slideshow flows without ever dipping to the
   background or snapping. Updates the label (which links to that photo's section) and builds the dots.
   Advances every few seconds; pauses only while a keyboard user is focused inside it or the browser tab
   is hidden. Clicking a dot jumps there and the timer restarts.
   "Reduce motion" users get a plain, quicker cross-fade with no drifting. */
(function () {
  const media = document.querySelector('.bf-hero-media');
  if (!media) return;
  const slides = [...media.querySelectorAll('.bf-slides img')];
  const label = media.querySelector('.bf-slide-label');
  const name = label && label.querySelector('.name');
  const dotsWrap = media.querySelector('.bf-dots');
  if (slides.length < 2) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DELAY = 5000;                    // time each photo is the main one
  const FADE = still ? 700 : 1800;       // cross-fade length
  const DRIFT = DELAY + FADE * 2;        // a photo keeps drifting until the next one has fully covered it
  const EASE_FADE = 'cubic-bezier(.45, 0, .25, 1)';

  // Zoom-and-pan paths; photos take them in turn so neighbouring photos move in different directions
  const PATHS = [
    ['scale(1.14) translate(-2.2%, 1.2%)', 'scale(1.03) translate(1.2%, -0.8%)'],   // zoom out, drift up-right
    ['scale(1.03) translate(1.8%, 0.6%)', 'scale(1.15) translate(-1.8%, -1%)'],     // zoom in, drift left
    ['scale(1.12) translate(1.6%, -1.4%)', 'scale(1.04) translate(-1.4%, 1.2%)'],   // zoom out, drift down-left
    ['scale(1.04) translate(-1.6%, -0.8%)', 'scale(1.14) translate(1.6%, 1%)']      // zoom in, drift right
  ];

  let current = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
  let timer = null;
  let paused = false;
  let fading = null;                     // the running cross-fade, finished early if a dot is clicked mid-fade
  const drifts = new Map();              // slide → its running drift animation

  const dots = slides.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show ' + s.dataset.name);
    b.addEventListener('click', () => { if (i !== current) { show(i); restart(); } });
    dotsWrap.appendChild(b);
    return b;
  });

  function drift(slide, n) {
    if (still || !slide.animate) return;
    const old = drifts.get(slide); if (old) old.cancel();
    const [from, to] = PATHS[n % PATHS.length];
    drifts.set(slide, slide.animate([{ transform: from }, { transform: to }], { duration: DRIFT, easing: 'linear', fill: 'forwards' }));
  }

  function updateLabel(s) {
    dots.forEach((d, n) => d.setAttribute('aria-current', n === current ? 'true' : 'false'));
    if (name) name.textContent = s.dataset.name;
    if (label) {
      label.setAttribute('href', s.dataset.target);
      label.classList.remove('swap'); void label.offsetWidth; label.classList.add('swap');   // replay the label's entrance
    }
  }

  function show(i) {
    if (fading) { const f = fading; f.finish(); f.cleanup(); }   // a click mid-fade completes the current fade first
    const prev = slides[current];
    current = (i + slides.length) % slides.length;
    const next = slides[current];

    slides.forEach(s => { if (s !== prev && s !== next) s.classList.remove('is-active', 'is-prev'); });
    prev.classList.remove('is-active'); prev.classList.add('is-prev');   // stays fully visible underneath, still drifting
    next.classList.remove('is-prev'); next.classList.add('is-active');   // sits on top and fades in
    drift(next, current);
    updateLabel(next);

    if (!next.animate) { prev.classList.remove('is-prev'); return; }
    const anim = next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, easing: EASE_FADE });
    let cleaned = false;
    anim.cleanup = () => {                             // runs once, whether the fade ends by itself or is cut short
      if (cleaned) return; cleaned = true;
      if (fading === anim) fading = null;
      if (prev.classList.contains('is-active')) return; // it came straight back: leave it showing
      prev.classList.remove('is-prev');                // now fully covered: hide it and stop its drift
      const d = drifts.get(prev); if (d) { d.cancel(); drifts.delete(prev); }
    };
    anim.onfinish = anim.oncancel = anim.cleanup;
    fading = anim;
  }

  function start() { if (!timer && !paused && !document.hidden) timer = setInterval(() => show(current + 1), DELAY); }
  function stop() { clearInterval(timer); timer = null; }
  function restart() { stop(); start(); }

  // Only keyboard users tabbing into the slideshow pause it, so a mouse click on a dot never stops it.
  media.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { paused = true; stop(); } });
  media.addEventListener('focusout', () => { if (paused) { paused = false; start(); } });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  // First photo: already showing, just start it drifting
  slides.forEach((s, n) => s.classList.toggle('is-active', n === current));
  drift(slides[current], current);
  updateLabel(slides[current]);
  start();
})();
