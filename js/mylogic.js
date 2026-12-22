/* Mylogic launch page (mylogic.html) — confetti.
   - Confetti and streamers (gold, green, blue, white) shoot up from the banner's two bottom corners in one big burst when
     the page opens, then settle and stop.
   - Every "Log into Mylogic" button throws a small burst from itself when clicked (the login opens in a new tab).
   People who prefer reduced motion get no confetti. Styles: css/mylogic.css. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const COLOURS = ['#ffd24a', '#f5b82e', '#ffe58f', '#12d699', '#2ff0b4', '#00b68a', '#4d95d8', '#7fd0ff', '#ffffff', '#1642fd'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];

  // One confetti layer on a canvas. size() returns the canvas's CSS size.
  function Layer(canvas, size) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, pieces = [], running = false, last = 0, rain = 0, rainAcc = 0;
    const resize = () => {
      const s = size(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = s.w; h = s.h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const make = (x, y, vx, vy) => {
      const kind = Math.random() < .22 ? 'streamer' : Math.random() < .25 ? 'dot' : 'rect';
      return { x, y, vx, vy, kind, c: pick(COLOURS), s: rand(6, 11), rot: rand(0, 6.28), vr: rand(-.2, .2),
               flip: rand(0, 6.28), vf: rand(.08, .2), len: rand(26, 44), wob: rand(0, 6.28), life: 0 };
    };
    const draw = p => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = ctx.strokeStyle = p.c;
      if (p.kind === 'rect') { ctx.scale(1, Math.cos(p.flip)); ctx.fillRect(-p.s / 2, -p.s / 3.2, p.s, p.s / 1.6); }
      else if (p.kind === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.s / 3, 0, 6.283); ctx.fill(); }
      else {                                                       // curly streamer
        ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i <= 10; i++) { const t = i / 10; const yy = (t - .5) * p.len; const xx = Math.sin(t * 7 + p.wob) * 5; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
      ctx.restore();
    };
    const frame = now => {
      const dt = Math.min(48, now - (last || now)) / 16.67; last = now;
      if (rain) { rainAcc += dt * rain; while (rainAcc >= 1 && pieces.length < 90) { rainAcc--; pieces.push(make(rand(0, w), -20, rand(-.6, .6), rand(1, 2.2))); } }
      ctx.clearRect(0, 0, w, h);
      pieces = pieces.filter(p => {
        p.life += dt;
        p.vx *= Math.pow(.985, dt); p.vy = Math.min(p.vy + .12 * dt, p.kind === 'streamer' ? 2.4 : 3.2);
        p.x += (p.vx + Math.sin(p.life * .05 + p.wob) * .6) * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt; p.flip += p.vf * dt; p.wob += .04 * dt;
        draw(p);
        return p.y < h + 40 && p.x > -60 && p.x < w + 60;
      });
      if (pieces.length || rain) requestAnimationFrame(frame); else { running = false; last = 0; }
    };
    const start = () => { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } };
    return {
      resize,
      burst(x, y, n, spread, power, angle = -Math.PI / 2) {
        for (let i = 0; i < n; i++) { const a = angle + rand(-spread, spread); const v = rand(power * .45, power); pieces.push(make(x, y, Math.cos(a) * v, Math.sin(a) * v)); }
        start();
      },
      setRain(rate) { rain = rate; if (rate) start(); }
    };
  }

  // ---- Banner confetti
  const hero = document.querySelector('.ml-hero');
  const canvas = hero && hero.querySelector('.ml-confetti');
  if (hero && canvas) {
    const layer = Layer(canvas, () => ({ w: hero.clientWidth, h: hero.clientHeight }));
    layer.resize();
    if ('ResizeObserver' in window) new ResizeObserver(layer.resize).observe(hero); else window.addEventListener('resize', layer.resize);
    // Confetti cannons in the banner's two bottom corners, aimed up and inwards (the user asked for this, 2026-12-22).
    // The launch speed comes from the banner's height, so the confetti reaches near the top on any screen size.
    // One big burst when the page loads, then nothing more (the user asked for no repeat puffs, 2026-12-22).
    const fire = (n, boost) => {
      const w = hero.clientWidth, h = hero.clientHeight, tilt = .5;
      const power = Math.sqrt(2 * .12 * h) / Math.cos(tilt) * boost;
      layer.burst(0, h, n, .32, power, -Math.PI / 2 + tilt);           // bottom-left, towards the top right
      layer.burst(w, h, n, .32, power, -Math.PI / 2 - tilt);           // bottom-right, towards the top left
    };
    setTimeout(() => fire(hero.clientWidth < 700 ? 90 : 170, 1.15), 650);  // the opening celebration
  }

  // ---- A small burst from each "Log into Mylogic" button when it's clicked
  let pop = null;
  document.querySelectorAll('[data-ml-pop]').forEach(btn => btn.addEventListener('click', () => {
    if (!pop) {
      const c = document.createElement('canvas'); c.className = 'ml-pop'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
      pop = Layer(c, () => ({ w: window.innerWidth, h: window.innerHeight })); pop.resize();
      window.addEventListener('resize', pop.resize);
    }
    const r = btn.getBoundingClientRect();
    pop.burst(r.left + r.width / 2, r.top + r.height / 2, 60, 1.1, 14);
  }));
})();
