/* Fuelogic motion layer — load-in and scroll animations for every page (styles: css/motion.css).
   ------------------------------------------------------------------------------------------------
   SHARED (all pages): scroll progress bar · hero copy arrives line by line · section headings rise
   from behind a line · existing .reveal grids cascade left-to-right instead of all at once · the
   brand pins drift as you scroll · green CTA band and footer stagger in.
   PAGE-SPECIFIC moments are in PAGES below, keyed by file name — each tied to what the page is about.
   To animate a new page: load css/motion.css + js/motion.js, then add an entry to PAGES if it needs
   its own moments (the shared effects apply automatically).
   Respects prefers-reduced-motion (only the progress bar's absence differs: nothing animates).      */
(function () {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const $$ = (sel, ctx = document) => sel ? [...ctx.querySelectorAll(sel)] : [];

  // ------------------------------------------------------------------ page-specific moments
  // items: [selector, variant, stepMs, baseDelayMs]  → elements sharing a parent stagger together
  // stepper: [gridSel, iconSel, { whole: true }?] → progress line through a row of steps, each lit as the line reaches it
  //          (whole: fill the line and light every step once the entire row is on screen)
  const PAGES = {
    'homepage-new-design.html': {        // fuel cost management overview
      items: [
        ['.analyse-band .analyse-item', 'left', 120],          // what we analyse, one after another
        ['.testimonials .office', 'wipe-left'],
        ['.approach-top > p', 'up', 0, 200]
      ],
      stepper: [['.steps', 'img']],                              // Analyse → Identify → Recommend → Source → Manage
      heroAfterIntro: true
    },
    'about-us.html': {                    // company story, values, what we're known for
      items: [['.ph-values > span', 'pop', 110, 450], ['.fact', 'up', 140], ['.pv', 'pop', 140], ['.brand-chip', 'pop', 90], ['.leo-role', 'up', 140], ['.feature', 'up', 120], ['.sector-list > div', 'pop', 70]],
      draw: '.sectors-note svg path',                            // "Same savings." underline writes itself
      count: '.fact'                                              // 2009 · 25 years
    },
    'mylogic.html': {                     // a launch: the four launch facts pop in like party cards, the bulk-only note and login rise in
      items: [['.ml-feat', 'pop', 120], ['.ml-notice', 'up', 0, 150], ['.ml-final > *', 'up', 120, 200]]
    },
    'careers.html': {                     // joining the team: perks pop up, vacancies line up like a job board
      items: [
        ['.cr-hero-facts li', 'pop', 110, 500],
        ['.cr-photo img', 'wipe'],
        ['.cr-photo figcaption', 'pop', 0, 700],
        ['.cr-job', 'up', 120],
        ['.cr-filter button', 'pop', 80, 200]
      ]
    },
    'meet-the-team.html': {               // people stepping in
      items: [['.portrait img', 'wipe'], ['.careers-band .wrap > *', 'up', 110]]
    },
    'faqs.html': {                        // questions line up, help card and topics step in
      // the search box, topic buttons and help card (.faq-side) are left out on purpose: always visible, never animated
      items: [['.faq-hero-facts > span', 'pop', 110, 450], ['.faq-item', 'up', 70], ['.faq-group-ico', 'pop']]
    },
    'contact-us.html': {                  // ways to reach us line up, office address and hours step in (the form itself stays calm)
      items: [['.cu-hero-facts > span', 'pop', 110, 450], ['.cu-quick > .cu-q', 'up', 110, 150], ['.cu-side > *', 'up', 130, 200], ['.cu-help a', 'left', 90]]
    },
    'apply.html': {                       // choosing an application: shortcuts pop in, brands/products tick in, the 3 steps light in order
      stepper: [['.ap-steps', '.ap-step-ico']],                    // choose → apply now → we'll be in contact
      items: [['.ap-jump li', 'pop', 110, 450], ['.ap-chips li', 'pop', 60, 350], ['.ap-actions > *', 'up', 110, 250]]
    },
    'site-locator.html': {                // finding a forecourt: search options pop in, the 3 how-to steps light in order, network logos drop onto the map
      stepper: [['.sl-steps', '.sl-step-ico']],                    // choose a search → enter a postcode → filter networks
      items: [['.sl-hero-facts li', 'pop', 110, 450], ['.sl-net-grid > li', 'pop', 80, 100]]
    },
    'how-we-help.html': {                 // charities supported, things we've done
      items: [['.done-list li', 'tick', 110], ['.photo-frame img', 'wipe'], ['.cause-grid > *', 'pop', 80]],
      count: '.raised-total'
    },
    'products-and-services.html': {       // the range of services
      items: [['.ps-media', 'wipe']]
    },
    'fuel-cards.html': {                  // cards dealt onto the table, card art you can tilt
      tilt: '.fc-art',
      stepper: [['.fc-step-grid', '.fc-step-ico']],
      items: [['.fc-help', 'up']]
    },
    'shell-card.html': {
      tilt: '.sc-art',
      count: '.sc-stats',                                         // 1,100 Shell sites · 3,483 stations
      items: [['.sc-facts > *', 'pop', 90]]
    },
    'uk-fuels.html': {                    // same card-page moments as the Shell Card page
      tilt: '.sc-art',
      count: '.uf-stats',                                         // 3,497 UK sites
      items: [['.sc-facts > *', 'pop', 90]]
    },
    'esso-card-connect.html': {           // same single-card layout as UK Fuels
      tilt: '.sc-art',
      count: '.uf-stats',                                         // 3,600 UK stations
      items: [['.sc-facts > *', 'pop', 90]]
    },
    'keyfuels.html': {                    // same single-card layout as UK Fuels
      tilt: '.sc-art',
      count: '.uf-stats',                                         // 3,000+ multi-branded sites
      items: [['.sc-facts > *', 'pop', 90]]
    },
    'supermarket.html': {                 // same single-card layout as Keyfuels
      tilt: '.sc-art',
      count: '.uf-stats',                                         // 1,350+ supermarket stations
      items: [['.sc-facts > *', 'pop', 90], ['.sm-brands .sc-brands > li', 'pop', 90]]
    },
    'pay-as-you-go.html': {               // same single-card layout as Supermarket / Keyfuels
      tilt: '.sc-art',
      count: '.uf-stats',                                         // 3,000+ fuel sites
      items: [['.sc-facts > *', 'pop', 90], ['.pg-info > li', 'pop', 90]]
    },
    'prime-card.html': {                  // same single-card layout as UK Fuels / Keyfuels
      tilt: '.sc-art',
      count: '.uf-stats, .pc-split-item, .pc-highlights li',      // 3,254 sites; 143 / 867 / 2,244 split; 12 brands (one number each)
      items: [['.pc-highlights > li', 'up', 110, 250], ['.sc-facts > *', 'pop', 90], ['.pc-bar > i', 'wipe-left', 140]]
    },
    'fastfuel-texaco.html': {             // same single-card layout as UK Fuels / Keyfuels
      tilt: '.sc-art',
      count: '.uf-stats',                                         // 3,200+ UK stations
      items: [['.sc-facts > *', 'pop', 90]]
    },
    'shell-electric.html': {              // same single-card layout as Esso / UK Fuels
      tilt: '.sc-art',
      count: '.uf-stats',                                         // 22,000+ charge points
      items: [['.sc-facts > *', 'pop', 90], ['.se-points li', 'left', 120], ['.se-step', 'up', 140]]
    },
    'ev-solutions.html': {                // charging up: network figures count, charger logos plug in, the EV card tilts
      tilt: '.ev-card-art',
      count: '.ev-stats',                                         // 22,000+ / +7,000 / +370 charge points
      items: [
        ['.ev-facts li', 'pop', 110, 500],
        ['.ev-net-photo img', 'wipe'],
        ['.ev-app-badges a', 'up', 110, 200],
        ['.ev-logos li', 'pop', 70, 150],
        ['.ev-perks li', 'pop', 110, 250],
        ['.ev-brands li', 'pop', 110, 200],
        ['.ev-wr-facts > div', 'up', 110, 200]
      ]
    },
    'tank-solutions.html': {              // fuel storage: tank photos rise in, capacities count, the ilogic perks tick off
      tilt: '.tk-ilogic-art',                                     // the ilogic sensor leans toward the pointer
      count: '.tk-sizes',                                         // 500L · 120,000L
      items: [
        ['.tk-facts li', 'pop', 110, 500],
        ['.tk-match li', 'pop', 100, 250],
        ['.tk-pay', 'up', 0, 400],
        ['.tk-split-photo img', 'wipe'],                           // each tank photo rises into view from the bottom
        ['.tk-split-photo figcaption', 'pop', 0, 900],
        ['.tk-points li', 'left', 120, 200],
        ['.tk-perks li', 'tick', 100, 250]
      ]
    },
    'monitoring-device.html': {           // ilogic: readings come in, alerts and reorders step through, figures count
      stepper: [['.md-steps', '.md-step-ico']],                    // monitor → alert → reorder
      count: '.md-feature-grid',                                  // up to 4m · 5 years
      items: [
        ['.md-facts li', 'pop', 110, 500],
        ['.md-chips li', 'pop', 100, 250],
        ['.md-points li', 'left', 120, 200],
        ['.md-portal-art img', 'wipe'],
        ['.md-actions > *', 'up', 110, 300]
      ]
    },
    'additives.html': {                   // Exocet additives: benefits pop in, each product photo rises, ticks check off, the dose counts
      count: '.ad-ratio-figure',                                  // 200ml treats 2,000 litres
      items: [
        ['.ad-facts li', 'pop', 110, 500],
        ['.ad-chips li', 'pop', 100, 250],
        ['.ad-range-nav a', 'pop', 100, 200],
        ['.ad-product-photo img', 'wipe'],                         // each product photo rises into view from the bottom
        ['.ad-product-photo figcaption', 'pop', 0, 900],
        ['.ad-ticks li', 'tick', 100, 250],
        ['.ad-two li', 'left', 120, 200],
        ['.ad-advisor-actions > *', 'up', 110, 300]
      ]
    },
    'insurance.html': {                   // business insurance: covers tick off down the list, partner reasons pop in, stories rise like cards
      count: '.in-cover-panel h3 small',                          // 40 types · 5 types of cover
      items: [
        ['.in-facts li', 'pop', 110, 500],
        ['.in-chips li', 'pop', 100, 250],
        ['.in-cover-list li', 'tick', 35, 150],                   // every type of cover checks off in turn
        ['.in-split-photo > img', 'wipe'],
        ['.in-pa-points li', 'pop', 110, 500],
        ['.in-steps li', 'left', 130, 250],                        // form → schedules → expert
        ['.in-story', 'up', 110, 100],
        ['.in-advisor-actions > *', 'up', 110, 300]
      ]
    },
    'fuel-solutions.html': {              // the product range: tiles pop in one by one, photos rise, ticks check off, the stations count up
      count: '.fs-stat-num',                                      // 3,000+ fuel stations
      items: [
        ['.fs-facts li', 'pop', 110, 500],
        ['.fs-tile', 'up', 110, 150],                              // Fuel Cards → AdBlue → Additives → Bulk Fuel
        ['.fs-product-photo img', 'wipe'],                         // each product photo rises into view from the bottom
        ['.fs-product-photo figcaption', 'pop', 0, 900],
        ['.fs-chips li', 'pop', 80, 250],
        ['.fs-ticks li', 'tick', 100, 250],
        ['.fs-actions > *', 'up', 110, 300],
        ['.fs-advisor-actions > *', 'up', 110, 300]
      ]
    },
    'bulk-fuels.html': {                  // tanks filling up
      items: [['.bf-photo', 'fill'], ['.bf-trust li', 'pop', 110, 500], ['.bf-rdco-card', 'up']]
    },
    'diesel.html': {                      // road diesel: vehicles drive in, photos open like a windscreen, figures count up
      items: [
        ['.bf-trust li', 'left', 120, 500],                       // lorries, vans, buses, trains pull in one by one
        ['.dz-fuelnav a', 'left', 60, 300],
        ['.dz-acronym li', 'pop', 120],                            // D · E · R · V spelled out tile by tile
        ['.dz-copy .body-copy > p', 'up', 110],
        ['.dz-actions > *', 'up', 90, 250],
        ['.dz-photo img', 'wipe'],
        ['.dz-photo figcaption', 'pop', 0, 650],
        ['.dz-why-grid li', 'pop', 90],
        ['.dz-alt', 'right', 140, 200],
        ['.dz-fame-card', 'up', 160],
        ['.dz-stats > div', 'pop', 140, 450]
      ],
      count: '.dz-stats'                                          // 8.5% → 12.4% renewable content
    },
    'gas-oil.html': {                     // red diesel: off-road uses pop up, standards line up, the equipment list ticks off
      items: [
        ['.bf-trust li', 'left', 120, 500],                       // agriculture, forestry, railways, heating pull in
        ['.dz-fuelnav a', 'left', 60, 300],
        ['.dz-copy .body-copy > p', 'up', 110],
        ['.dz-actions > *', 'up', 90, 250],
        ['.dz-photo img', 'wipe'],
        ['.dz-photo figcaption', 'pop', 0, 650],
        ['.go-uses li', 'pop', 90],                                // the six permitted uses
        ['.dz-alt', 'right', 140, 200],
        ['.go-spec-card', 'up', 160],                              // A2 · D · EN590
        ['.go-ind-list li', 'tick', 70],
        ['.go-help', 'up']
      ]
    },
    'rdco-forms.html': {                  // rebated fuel paperwork: the HMRC card's forms slide in, the rules and forms rise, usage codes tick off in order
      items: [['.rd-hmrc', 'right', 0, 350], ['.rd-hmrc-list li', 'up', 120, 650], ['.rd-asks li', 'tick', 70, 200], ['.rd-actions > *', 'up', 110, 250], ['.rd-code', 'pop', 60, 0]]
    },
    'kerosene.html': {                    // heating oil: uses light up one by one, the distillation steps fill in, kerosene drawn off
      items: [
        ['.bf-trust li', 'left', 120, 500],                       // aviation, homes, business, agriculture
        ['.dz-fuelnav a', 'left', 60, 300],
        ['.dz-copy .body-copy > p', 'up', 110],
        ['.dz-actions > *', 'up', 90, 250],
        ['.dz-photo img', 'wipe'],
        ['.dz-photo figcaption', 'pop', 0, 650],
        ['.ks-compare-grid li', 'pop', 110],                       // lower viscosity · freezing point · higher flash point · shelf life
        ['.ks-use-grid li', 'pop', 90],
        ['.ks-fractions li', 'pop', 80, 200],
        ['.go-ind-list li', 'tick', 80],
        ['.ks-help', 'up']
      ],
      stepper: [['.ks-steps', '.ks-step-ico']]                     // drilled → heated → separated → kerosene → delivered
    },
    'adblue.html': {                      // exhaust fluid: sizes stack up, the urea mix fills like a tank, the SCR steps run in order
      items: [
        ['.bf-trust li', 'left', 120, 500],                       // delivery, packs to bulks, pumps & tanks, lower NOx
        ['.dz-fuelnav a', 'left', 60, 300],
        ['.dz-copy .body-copy > p', 'up', 110],
        ['.dz-actions > *', 'up', 90, 250],
        ['.dz-photo img', 'wipe'],
        ['.dz-photo figcaption', 'pop', 0, 650],
        ['.ab-sizes .ks-compare-grid li', 'pop', 110],             // 20L · IBC · bulk · pumps & tanks
        ['.ab-mix-bar', 'wipe'],                                   // 32.5% urea / 67.5% water, drawn left to right
        ['.ks-fractions li', 'pop', 80, 200],                      // what affects consumption
        ['.ab-timeline li', 'left', 140],                          // Euro 4 (2005) → Euro 5 (2009)
        ['.dz-stats > div', 'pop', 120, 200],
        ['.ab-adv-grid li', 'pop', 90],
        ['.ab-help', 'up']
      ],
      stepper: [['.ab-steps', '.ks-step-ico']]                     // stored → dosed → converted → refilled
    },
    'greener-fuels.html': {               // growing greener: options sprout, benefits tick off, offsetting step by step
      items: [['.gf-option', 'pop', 100], ['.bf-trust li', 'pop', 110, 500], ['.gf-photo', 'wipe'], ['.gf-adv-list li', 'tick', 80]],
      stepper: [['.gf-steps', '.gf-step-num', { whole: true }]],  // all 4 steps light once the row is fully in view
      count: '.gf-stat',                                          // up to 90% lower emissions
      heroAfterIntro: true                                        // banner copy waits for the seedling intro (css/eco-intro.css)
    },
    'hvo.html': {                         // a cleaner fuel: benefits tick off, the emissions figure counts up
      items: [['.bf-trust li', 'pop', 110, 500], ['.hv-glance li', 'tick', 110], ['.gf-photo', 'wipe'], ['.gf-adv-list li', 'tick', 80], ['.gf-option', 'pop', 100]],
      count: '.gf-stat, .hv-glance-stat'                          // up to 90% lower emissions
    },
    'gtl.html': {                         // cleaner combustion: benefits tick off, approvals line up, figures count
      items: [['.bf-trust li', 'pop', 110, 500], ['.hv-glance li', 'tick', 110], ['.gf-photo', 'wipe'], ['.gt-oem-list li', 'pop', 70], ['.gf-adv-list li', 'tick', 80], ['.gf-option', 'pop', 100]],
      count: '.gf-stat, .gt-stats'                                // up to 25% NOx · 38% particulates
    },
    'carbon-offsetting.html': {           // step by step to net zero: the process line fills, products tick off
      items: [['.bf-trust li', 'pop', 110, 500], ['.co-products li', 'tick', 90], ['.co-logos li', 'pop', 110], ['.gf-option', 'pop', 100]],
      stepper: [['.gf-steps', '.gf-step-num']]
    },
    'fuel-bill-analysis.html': {          // the review process: every part of the bill checked, step by step
      stepper: [['.fba-steps', '.fba-step-ico']],                  // details → bills → info (each icon rings as it lights: css/fuel-bill-analysis.css)
      tilt: '.fba-review',                                         // the live "Fuel bill review" card leans toward the pointer
      items: [
        ['.fba-trust li', 'pop', 110, 500],
        ['.fba-sub', 'up', 0, 200],
        ['.fba-about-media img', 'wipe'],
        ['.fba-badge', 'pop', 0, 750],                             // "We handle the switch-over" lands after the photo
        ['.fba-about .body-copy > p', 'up', 110, 150],
        ['.fba-values > *', 'pop', 100, 300]
      ],
      count: '.fba-trust'                                         // 100% confidential
    },
    'fuel-bill-analysis-form.html': {     // calm: the form must stay easy to fill in
      items: [['.fbf-side > *', 'up', 110, 300]]
    },
    'apply-fuel-card.html': {             // application forms: calm too, only the hero promises and sidebar move
      items: [['.af-trust li', 'pop', 110, 450], ['.fbf-side > *', 'up', 110, 300]]
    },
    'apply-bulk-fuel.html': {
      items: [['.af-trust li', 'pop', 110, 450], ['.fbf-side > *', 'up', 110, 300]]
    },
    'apply-other-services.html': {
      items: [['.af-trust li', 'pop', 110, 450], ['.fbf-side > *', 'up', 110, 300]]
    },
    'bulk-fuel-quote.html': {
      items: [['.af-trust li', 'pop', 110, 450], ['.fbf-side > *', 'up', 110, 300]]
    },
    'rdco-kerosene-form.html': {
      items: [['.af-trust li', 'pop', 110, 450], ['.fbf-side > *', 'up', 110, 300]]
    },
    'rdco-gas-oil-form.html': {
      items: [['.af-trust li', 'pop', 110, 450], ['.fbf-side > *', 'up', 110, 300]]
    }
  };

  // ------------------------------------------------------------------ progress bar (always useful)
  const bar = document.createElement('div');
  bar.className = 'm-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  if (reduce) { updateBar(); window.addEventListener('scroll', updateBar, { passive: true }); return; }

  const cfg = PAGES[page] || {};
  const animated = new Set();
  const isBusy = el => getComputedStyle(el).animationName !== 'none';   // leave existing CSS animations alone

  // ------------------------------------------------------------------ observer
  const pending = new Set();
  const trip = el => {
    if (!pending.delete(el)) return;
    io.unobserve(el);
    const fns = el.__mFire || []; el.__mFire = null; fns.forEach(f => f());
  };
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) trip(en.target); }),
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  // An element can be watched by more than one effect (e.g. a title and a group sharing a parent)
  const watch = (el, fn) => { (el.__mFire = el.__mFire || []).push(fn); pending.add(el); io.observe(el); };
  // Safety net for fast scrolling / jumps: anything that has reached (or passed) the viewport fires anyway
  function sweep() {
    const lim = window.innerHeight * 0.94;
    pending.forEach(el => { const r = el.getBoundingClientRect(); if ((r.width || r.height) && r.top < lim) trip(el); });
  }

  // After an element has revealed, remove our markers so its own hover transitions work again
  function settle(el, ms) {
    setTimeout(() => { el.removeAttribute('data-m'); el.style.removeProperty('--m-i'); el.style.removeProperty('--m-step'); el.style.removeProperty('--m-base'); }, ms);
  }

  // Tag a set of elements; those sharing a parent stagger together when the parent comes into view
  function group(els, variant, step = 90, base = 0, trigger = 'scroll') {
    els = els.filter(el => !animated.has(el) && !el.classList.contains('reveal') && !isBusy(el));
    const byParent = new Map();
    els.forEach(el => { const p = el.parentElement; if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(el); });
    byParent.forEach((kids, parent) => {
      kids.forEach((el, i) => {
        animated.add(el);
        el.dataset.m = variant;
        el.style.setProperty('--m-i', i);
        el.style.setProperty('--m-step', step + 'ms');
        if (base) el.style.setProperty('--m-base', base + 'ms');
        if (variant === 'deal') el.style.setProperty('--m-rot', (i % 2 ? 6 : -7) + 'deg');
        if (variant === 'fill') { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; const l = document.createElement('span'); l.className = 'm-liquid'; el.appendChild(l); }
      });
      const fire = () => { kids.forEach(el => el.classList.add('m-in')); kids.forEach((el, i) => settle(el, base + i * step + 1600)); };
      // Clipped variants (wipe / fill) start with zero visible area, so the browser never reports them
      // as on screen — watch their (unclipped) container instead.
      const clipped = /^(wipe|wipe-left|fill)$/.test(variant);
      // A parent with no box of its own (display: contents, used by the phone layouts to reorder children)
      // is never reported as on screen, so its children would stay hidden — watch each child instead.
      const boxless = getComputedStyle(parent).display === 'contents';
      if (trigger === 'now') requestAnimationFrame(() => requestAnimationFrame(fire));
      else if (typeof trigger === 'function') trigger(fire);
      else if (boxless && !clipped) kids.forEach((el, i) => watch(el, () => { el.classList.add('m-in'); settle(el, base + i * step + 1600); }));
      else watch(kids.length === 1 && !clipped ? kids[0] : parent, fire);
    });
  }

  // ------------------------------------------------------------------ SHARED: hero copy, line by line
  function afterIntro(fn) {
    const intro = document.getElementById('intro');
    if (!intro) return fn();
    let done = false; const go = () => { if (!done) { done = true; fn(); } };
    setTimeout(go, 2850);                                        // as the intro starts to open
    new MutationObserver((m, obs) => { if (!document.getElementById('intro')) { obs.disconnect(); go(); } }).observe(document.body, { childList: true });
  }
  if (cfg.heroAfterIntro) {
    group($$('.hero-copy > *'), 'up', 110, 150, afterIntro);
    // inner pages with their own intro (Greener Fuels): the page-hero copy waits for it too
    $$('.page-hero h1').forEach(h1 => group([...h1.parentElement.children].filter(el => !el.matches('script')), 'up', 100, 60, afterIntro));
  } else {
    $$('.page-hero h1').forEach(h1 => group([...h1.parentElement.children].filter(el => !el.matches('script')), 'up', 100, 60, 'now'));
  }

  // ------------------------------------------------------------------ SHARED: headings rise from behind a line
  const titles = $$('.sec-title, .analyse-head h2, .why > .wrap > h2, .approach h2, .sectors h2, .why .tagline, .team-head h2')
    .filter(h => !h.closest('.page-hero, .intro') && !h.querySelector('.m-mask'));
  titles.forEach(h => {
    const mask = document.createElement('span'); mask.className = 'm-mask';
    const inner = document.createElement('span'); inner.className = 'm-mask-in';
    while (h.firstChild) inner.appendChild(h.firstChild);
    mask.appendChild(inner); h.appendChild(mask);
    h.classList.add('m-title');
    watch(h, () => h.classList.add('m-in'));
  });
  group($$('.eyebrow-blue, .approach .eyebrow, .why .sub').filter(el => !el.closest('.page-hero')), 'up', 0);

  // ------------------------------------------------------------------ SHARED: .reveal grids cascade by column
  const revealParents = new Set($$('.reveal').map(el => el.parentElement));
  revealParents.forEach(p => {
    const kids = [...p.children].filter(el => el.classList.contains('reveal'));
    if (kids.length < 2) return;
    kids.forEach(el => {
      const col = kids.filter(o => Math.abs(o.offsetTop - el.offsetTop) < 8 && o.offsetLeft < el.offsetLeft - 8).length;
      if (!col) return;
      el.style.transitionDelay = (col * 110) + 'ms';
      const clear = () => { el.style.transitionDelay = ''; };
      el.addEventListener('transitionend', clear, { once: true });
      setTimeout(clear, 2500);
    });
  });

  // ------------------------------------------------------------------ SHARED: green CTA band + footer
  group($$('.cta-band .cstage > :not(.pin)'), 'up', 90);
  group($$('.site-footer .ft-grid > *'), 'up', 90);
  group($$('.site-footer .ft-hmrc'), 'up');
  group($$('.partner-row > *'), 'pop', 70);

  // ------------------------------------------------------------------ PAGE: items
  (cfg.items || []).forEach(([sel, v, step, base]) => group($$(sel), v, step ?? 90, base || 0));

  // ------------------------------------------------------------------ PAGE: self-drawing lines
  $$(cfg.draw).forEach(path => {
    const len = Math.ceil(path.getTotalLength ? path.getTotalLength() : 300);
    path.style.setProperty('--m-len', len);
    path.classList.add('m-draw');
    watch(path.closest('svg') || path, () => path.classList.add('m-in'));
  });

  // ------------------------------------------------------------------ PAGE: counting numbers
  function countUp(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const jobs = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const m = n.nodeValue.match(/(\d{1,3}(?:,\d{3})+|\d+\.\d+|\d{2,})/);
      if (!m) continue;
      const dp = (m[1].split('.')[1] || '').length;              // decimals, e.g. 8.5% / 12.4%
      const target = dp ? parseFloat(m[1]) : parseInt(m[1].replace(/,/g, ''), 10);
      const isYear = !dp && target >= 1900 && target <= 2100 && !m[1].includes(',');
      const start = isYear ? target - 15 : 0;
      const fmt = v => dp ? v.toFixed(dp) : m[1].includes(',') ? v.toLocaleString('en-GB') : String(v);
      const before = n.nodeValue.slice(0, m.index), after = n.nodeValue.slice(m.index + m[1].length);
      const span = document.createElement('span'); span.className = 'm-count'; span.textContent = fmt(start);
      const frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(span);
      if (after) frag.appendChild(document.createTextNode(after));
      n.parentNode.replaceChild(frag, n);
      jobs.push({ span, start, target, fmt, dp });
    }
    if (!jobs.length) return;
    watch(el, () => {
      const t0 = performance.now(), dur = 1500;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        jobs.forEach(j => { const v = j.start + (j.target - j.start) * e; j.span.textContent = j.fmt(j.dp ? v : Math.round(v)); });
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  $$(cfg.count).forEach(countUp);

  // ------------------------------------------------------------------ PAGE: tilting card art (mouse only)
  if (window.matchMedia('(pointer: fine)').matches) {
    $$(cfg.tilt).forEach(el => {
      el.classList.add('m-tilt');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.classList.add('m-tilting');
        el.style.transform = `perspective(900px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('m-tilting'); el.style.transform = ''; });
    });
  }

  // ------------------------------------------------------------------ PAGE: step progress lines
  const steppers = [];
  (cfg.stepper || []).forEach(([gridSel, icoSel, opts]) => $$(gridSel).forEach(grid => {
    const steps = [...grid.children];
    const icons = steps.map(s => s.querySelector(icoSel)).filter(Boolean);
    if (icons.length < 2) return;
    if (getComputedStyle(grid).position === 'static') grid.style.position = 'relative';
    grid.classList.add('m-stepped');
    const line = document.createElement('div'); line.className = 'm-stepline'; line.setAttribute('aria-hidden', 'true');
    line.appendChild(document.createElement('i'));
    grid.prepend(line);
    steps.forEach((s, i) => { s.dataset.m = 'pop'; s.style.setProperty('--m-i', 0); animated.add(s); });
    const st = { grid, steps, icons, line, lit: -1, whole: !!(opts && opts.whole) };
    if (st.whole) line.classList.add('m-stepline-ease');
    // Measure with offsets (not getBoundingClientRect) so the line lines up with where the icons settle,
    // even if the steps are still mid slide-in when this runs.
    const offsetIn = el => { let x = 0, y = 0; for (let n = el; n && n !== grid; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y }; };
    // Each step's settled spot comes from offsets; the icon's spot inside its step comes from the rendered
    // boxes, scaled back to CSS px. That keeps the icon's own transforms (e.g. translateX(-50%) on the homepage)
    // but ignores the step's slide-in / pop and the homepage's stage scaling.
    const centreIn = ic => {
      const step = steps.find(s => s.contains(ic)), o = offsetIn(step);
      const sr = step.getBoundingClientRect(), ir = ic.getBoundingClientRect();
      const kx = sr.width / step.offsetWidth || 1, ky = sr.height / step.offsetHeight || 1;
      return { x: o.x + (ir.left + ir.width / 2 - sr.left) / kx, y: o.y + (ir.top + ir.height / 2 - sr.top) / ky };
    };
    st.layout = () => {
      const c = icons.map(centreIn);
      const sameRow = c.every(p => Math.abs(p.y - c[0].y) < 6);
      line.style.display = sameRow ? '' : 'none';
      st.sameRow = sameRow;
      if (!sameRow) return;
      line.style.left = c[0].x + 'px'; line.style.width = (c[c.length - 1].x - c[0].x) + 'px'; line.style.top = (c[0].y - 2) + 'px';
    };
    st.layout();
    steppers.push(st);
  }));
  function updateSteppers() {
    const vh = window.innerHeight;
    steppers.forEach(st => {
      const r = st.grid.getBoundingClientRect();
      let p = Math.max(0, Math.min(1, (vh * .88 - r.top) / (vh * .45)));
      const n = st.steps.length;
      // { whole: true }: once the entire row is on screen (e.g. arriving from a link), the line runs to the end
      // and the remaining steps light in turn as it reaches them, instead of waiting for more scroll.
      if (st.whole && (st.full || (r.top >= 0 && r.bottom <= vh))) {
        if (!st.full) {
          st.full = true;
          const from = p;
          st.steps.forEach((s, i) => {
            const at = st.sameRow ? i / (n - 1) : 0;
            if (at > from) setTimeout(() => { if (!s.classList.contains('m-in')) { s.classList.add('m-in'); settle(s, 1200); } }, (at - from) * 900);
          });
        }
        p = 1;
      }
      st.line.style.setProperty('--p', p.toFixed(3));
      st.steps.forEach((s, i) => {
        const at = st.sameRow ? i / (n - 1) : 0;
        if (p >= Math.min(at, .999) && !s.classList.contains('m-in')) { s.classList.add('m-in'); settle(s, 1200); }
      });
    });
  }

  // ------------------------------------------------------------------ SHARED: brand pins drift with scroll
  const drifters = $$('.ph-pin, .cta-band .pin').map(el => ({ el, speed: el.classList.contains('ph-pin') ? .12 : .08 }));
  function updateDrift() {
    const vh = window.innerHeight;
    drifters.forEach(d => {
      const r = d.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = ((r.top + r.height / 2) - vh / 2) * -d.speed;
      d.el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  }

  // ------------------------------------------------------------------ scroll loop
  function updateBar() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0})`;
  }
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; updateBar(); updateSteppers(); updateDrift(); sweep(); }); };
  // Scroll can settle while no frame is drawn (e.g. a background tab) — sweep again shortly after
  let sweepT = 0; window.addEventListener('scroll', () => { clearTimeout(sweepT); sweepT = setTimeout(sweep, 250); }, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { steppers.forEach(st => st.layout()); onScroll(); });
  window.addEventListener('load', () => { steppers.forEach(st => st.layout()); onScroll(); });

  root.classList.add('m-on');
  onScroll();
  setTimeout(() => { steppers.forEach(st => st.layout()); onScroll(); }, 600);   // fonts/images settled

  window.FuelogicMotion = { page, animatedCount: () => animated.size, titles: titles.length, steppers: steppers.length };
})();
