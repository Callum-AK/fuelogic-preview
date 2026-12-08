/* Fuelogic — application forms (apply-fuel-card.html, apply-bulk-fuel.html, apply-other-services.html).
   One script for all three, driven by the markup:
     - steps:      <fieldset class="fbf-step"> inside <form class="af-form">, with a matching .fbf-stepper
                   (the other-services form has a single step and no stepper)
     - checks:     every box with `required` must be filled; type="email" / type="tel" and
                   data-check="postcode | sortcode | account | number" are checked whenever filled;
                   a radio/tick-box group with data-required needs one choice; data-msg overrides a message
     - show/hide:  data-show-when="name=value" shows a block (and switches its boxes on) only while that
                   option is ticked; data-required-when="name=value" makes a box required only then
     - shortcuts:  <button class="af-copy" data-copy="from>to,from>to"> copies boxes (e.g. the director's details)
     - fuel cards: rows from <template id="card-row-tpl">, up to 20; "choose my cards later" switches them off;
                   ?network=<option value> (from a fuel card page's Apply now button) preselects card 1's network
     - signature:  draw with mouse/finger/pen on the canvas, or tick "use my typed name"
     - from the link: <select data-param="x"> is preselected from ?x=<option value> (other services: ?service=,
                   bulk fuel quote: ?fuel=); data-check="future" dates can't be before today

   SENDING: a form with data-endpoint posts its answers as JSON there. The fuel card form posts to
   /api/apply-fuel-card (serve.ps1 + server/fuel-card-mail.ps1) and the bulk fuel form to /api/apply-bulk-fuel
   (server/bulk-fuel-mail.ps1), and the other services form to /api/apply-other-services (server/other-services-mail.ps1);
   the server checks them again and emails them to the inbox in server/mail-settings.json with a PDF copy (and the
   signature, where there is one) attached. The thank-you panel only shows once the email has gone; otherwise an
   error shows and the answers stay in the form. See server/README.md. */
(function () {
  const form = document.querySelector('form.af-form');
  if (!form) return;

  const card = form.closest('.fbf-card');
  const steps = [...form.querySelectorAll('.fbf-step')];
  const stepper = [...card.querySelectorAll('.fbf-stepper li')];
  const progress = card.querySelector('.fbf-progress i');
  const backBtn = form.querySelector('.fbf-back');
  const nextBtn = form.querySelector('.fbf-next');
  const nextLabel = nextBtn.querySelector('span');
  const submitText = nextBtn.dataset.submit || 'Submit application';
  const params = new URLSearchParams(location.search);
  let current = 1, reached = 1, dirty = false, sent = false;

  if (stepper.length) card.style.setProperty('--steps', stepper.length);

  /* ---------- Error messages under each box ---------- */
  const holder = el => el.closest('.fbf-field');
  const errFor = el => {
    const key = el.id + '-err';
    let err = document.getElementById(key);
    if (!err) {
      const box = el.matches('[data-required]') ? el.parentElement : holder(el);
      if (!box) return null;
      err = document.createElement('p');
      err.className = 'fbf-err'; err.id = key;
      box.appendChild(err);
      const by = el.getAttribute('aria-describedby');
      el.setAttribute('aria-describedby', (by ? by + ' ' : '') + key);
    }
    return err;
  };
  const setError = (el, msg) => {
    const err = errFor(el);
    if (err) err.textContent = msg || '';
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const box = el.matches('[data-required]') ? el.parentElement : holder(el);
    if (box) box.classList.toggle('has-error', !!msg);
  };

  /* ---------- What each box needs ---------- */
  const labelText = el => {
    if (el.dataset.name) return el.dataset.name;
    const l = el.id && form.querySelector('label[for="' + el.id + '"]');
    return (l ? l.textContent : el.getAttribute('aria-label') || 'this box').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  };
  const lower = s => s.replace(/^(?!VAT|UK)([A-Z])(?![A-Z])/, c => c.toLowerCase());
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const RULES = {
    future: v => !/^\d{4}-\d{2}-\d{2}$/.test(v) ? 'Please choose a date.' : (v >= todayISO() ? '' : 'Please choose a date from today onwards.'),
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address, e.g. name@company.co.uk.',
    tel: v => (v.replace(/\D/g, '').length >= 10 && /^[+\d][\d\s()-]*$/.test(v)) ? '' : 'Please enter a valid phone number, e.g. 01376 574 410.',
    postcode: v => /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v) ? '' : 'Please enter a valid UK postcode, e.g. CO5 9AB.',
    sortcode: v => /^\d{6}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Please enter your 6-digit sort code, e.g. 12-34-56.',
    account: v => /^\d{8}$/.test(v.replace(/\s/g, '')) ? '' : 'Please enter your 8-digit account number.',
    number: v => /^\d[\d,]*(\.\d{1,2})?$/.test(v.replace(/\s|£/g, '')) ? '' : 'Please enter a number, e.g. 2,500.'
  };
  const check = el => {
    if (el.disabled || el.closest('[data-show-when][hidden]')) return '';
    if (el.matches('[data-required]')) {
      return el.querySelector('input:checked') ? '' : (el.dataset.msg || 'Please choose an option.');
    }
    if (el.type === 'checkbox') return (el.required && !el.checked) ? (el.dataset.msg || 'Please tick this box to continue.') : '';
    if (el.dataset.sign !== undefined) return signed() ? '' : 'Please sign in the box above, or tick the box to use your typed name.';
    const v = el.value.trim();
    if (!v) {
      if (!el.required) return '';
      if (el.dataset.msg) return el.dataset.msg;
      if (el.type === 'email') return 'Please enter an email address.';
      if (el.type === 'tel') return 'Please enter a phone number.';
      return (el.tagName === 'SELECT' ? 'Please choose the ' : 'Please enter the ') + lower(labelText(el)) + '.';
    }
    const rule = el.dataset.check || (el.type === 'email' ? 'email' : el.type === 'tel' ? 'tel' : '');
    return rule && RULES[rule] ? RULES[rule](v) : '';
  };
  const boxesIn = scope => [...scope.querySelectorAll('input:not([type="radio"]):not([type="hidden"]), select, textarea, [data-required], input[data-sign]')]
    .filter(el => !el.closest('[data-required]') || el.matches('[data-required]'));

  const validateStep = (n, focus = true) => {
    let firstBad = null;
    boxesIn(steps[n - 1]).forEach(el => {
      const msg = check(el);
      setError(el, msg);
      if (msg && !firstBad) firstBad = el;
    });
    if (firstBad && focus) {
      const details = firstBad.closest('details');
      if (details) details.open = true;
      const target = firstBad.matches('[data-required]') ? firstBad.querySelector('input') : firstBad.type === 'hidden' ? signBox : firstBad;
      (firstBad.type === 'hidden' ? signBox : target).scrollIntoView({ block: 'center', behavior: 'smooth' });
      (firstBad.type === 'hidden' ? (typedTick || target) : target).focus({ preventScroll: true });
    }
    return !firstBad;
  };

  // Re-check a box as soon as it's fixed, and on leaving it once something has been typed
  form.addEventListener('input', e => {
    dirty = true;
    const el = e.target.closest('[data-required]') || e.target;
    if (el.getAttribute('aria-invalid') === 'true') setError(el, check(el));
  });
  form.addEventListener('change', e => {
    const el = e.target.closest('[data-required]') || e.target;
    if (el.getAttribute('aria-invalid') === 'true') setError(el, check(el));
  });
  form.addEventListener('focusout', e => {
    const el = e.target;
    if (el.matches('input:not([type="radio"]):not([type="checkbox"]), select, textarea') && el.value.trim()) setError(el, check(el));
  });

  /* ---------- Show / hide and "required only when" ---------- */
  const isOn = spec => { const [n, v] = spec.split('='); return !!form.querySelector('[name="' + n + '"][value="' + v + '"]:checked, select[name="' + n + '"] option[value="' + v + '"]:checked'); };
  const applyConditions = () => {
    form.querySelectorAll('[data-show-when]').forEach(block => {
      const on = isOn(block.dataset.showWhen);
      block.hidden = !on;
      block.querySelectorAll('input, select, textarea').forEach(i => { i.disabled = !on; if (!on) setError(i.closest('[data-required]') || i, ''); });
      block.querySelectorAll('[data-required]').forEach(g => { if (!on) setError(g, ''); });
    });
    form.querySelectorAll('[data-required-when]').forEach(el => {
      const on = isOn(el.dataset.requiredWhen);
      el.required = on;
      const star = form.querySelector('label[for="' + el.id + '"] .req');
      if (star) star.hidden = !on;
      if (!on && el.getAttribute('aria-invalid') === 'true') setError(el, '');
    });
  };
  form.addEventListener('change', applyConditions);

  /* ---------- Copy boxes (e.g. "Same as director") ---------- */
  form.querySelectorAll('.af-copy').forEach(btn => btn.addEventListener('click', () => {
    btn.dataset.copy.split(',').forEach(pair => {
      const [from, to] = pair.split('>').map(s => document.getElementById(s.trim()));
      if (from && to && from.value.trim()) { to.value = from.value; if (to.getAttribute('aria-invalid') === 'true') setError(to, check(to)); }
    });
    dirty = true;
    btn.classList.add('is-done');
    const label = btn.querySelector('span');
    if (label) { const was = label.textContent; label.textContent = 'Copied'; setTimeout(() => { label.textContent = was; btn.classList.remove('is-done'); }, 1600); }
  }));

  /* ---------- Fuel card rows ---------- */
  const tpl = document.getElementById('card-row-tpl');
  const rowsBox = document.getElementById('card-rows');
  const addBtn = document.getElementById('card-add');
  const laterTick = document.getElementById('cards-later');
  const MAX_CARDS = 20;
  const renumber = () => {
    const rows = [...rowsBox.children];
    rows.forEach((row, i) => {
      const n = i + 1;
      row.querySelector('.af-cardno b').textContent = n;
      row.querySelectorAll('.af-n').forEach(s => { s.textContent = n; });   // screen-reader "for card N" in each label
      row.querySelectorAll('[data-k]').forEach(el => {
        const old = el.id, id = 'card' + n + '-' + el.dataset.k;
        el.id = id; el.name = 'card' + n + '_' + el.dataset.k;
        const lab = row.querySelector('label[for="' + old + '"]');
        if (lab) lab.htmlFor = id;
        const ids = [];
        const err = old && document.getElementById(old + '-err');
        if (err) { err.id = id + '-err'; ids.push(err.id); }
        if (el.dataset.k === 'emboss') { const count = row.querySelector('.af-count'); count.id = id + '-count'; ids.push(count.id); }
        if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
      });
      const rm = row.querySelector('.af-remove');
      rm.hidden = rows.length === 1;
      rm.setAttribute('aria-label', 'Remove card ' + n);
    });
    addBtn.disabled = rows.length >= MAX_CARDS || (laterTick && laterTick.checked);
  };
  const addRow = (focus) => {
    if (rowsBox.children.length >= MAX_CARDS) return;
    const row = tpl.content.firstElementChild.cloneNode(true);
    row.querySelectorAll('[data-k]').forEach(el => { el.id = 'card-new-' + el.dataset.k + '-' + Math.random().toString(36).slice(2, 7); });
    row.querySelectorAll('label[data-for]').forEach(l => { l.htmlFor = row.querySelector('[data-k="' + l.dataset.for + '"]').id; });
    rowsBox.appendChild(row);
    renumber();
    if (focus) row.querySelector('select').focus();
  };
  if (tpl && rowsBox) {
    addRow(false);
    addBtn.addEventListener('click', () => { addRow(true); dirty = true; });
    rowsBox.addEventListener('click', e => {
      const rm = e.target.closest('.af-remove');
      if (!rm) return;
      const row = rm.closest('.af-cardrow');
      const next = row.nextElementSibling || row.previousElementSibling;
      row.remove(); renumber();
      if (next) next.querySelector('select').focus();
    });
    rowsBox.addEventListener('input', e => {
      if (!e.target.matches('[data-k="emboss"]')) return;
      const count = e.target.closest('.fbf-field').querySelector('.af-count');
      const len = e.target.value.length, max = +e.target.maxLength;
      count.textContent = len + ' / ' + max;
      count.classList.toggle('is-full', len >= max);
    });
    if (laterTick) laterTick.addEventListener('change', () => {
      const off = laterTick.checked;
      rowsBox.classList.toggle('is-off', off);
      rowsBox.querySelectorAll('input, select, button').forEach(el => { el.disabled = off; if (off) setError(el, ''); });
      renumber();
    });
    // Arriving from a fuel card page: apply-fuel-card.html?network=keyfuels picks that network for card 1
    const net = params.get('network');
    const first = rowsBox.querySelector('[data-k="network"]');
    if (net && first && [...first.options].some(o => o.value === net)) first.value = net;
  }

  /* ---------- Signature ---------- */
  const signBox = document.getElementById('sign-box');
  const signData = form.querySelector('input[data-sign]');
  const typedTick = document.getElementById('sign-typed');
  let ink = false;
  const signed = () => ink || (typedTick && typedTick.checked && !!(document.getElementById('sign-name') || {}).value);
  let sizePad = () => {};
  if (signBox) {
    const canvas = signBox.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    let drawing = false, last = null;
    sizePad = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width === Math.round(r.width * dpr) && canvas.height === Math.round(r.height * dpr)) return;
      const prev = ink ? canvas.toDataURL() : null;
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#08275f';
      if (prev) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, r.width, r.height); img.src = prev; }
    };
    const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.addEventListener('pointerdown', e => {
      sizePad(); drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId);
      ctx.beginPath(); ctx.arc(last.x, last.y, 1.2, 0, Math.PI * 2); ctx.fillStyle = '#08275f'; ctx.fill();
    });
    canvas.addEventListener('pointermove', e => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
    });
    const end = () => {
      if (!drawing) return;
      drawing = false; ink = true; dirty = true;
      signBox.classList.add('is-signed');
      signData.value = canvas.toDataURL('image/png');
      if (signData.getAttribute('aria-invalid') === 'true') setError(signData, '');
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    signBox.querySelector('.af-sign-clear').addEventListener('click', () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ink = false; signData.value = ''; signBox.classList.remove('is-signed');
    });
    const typedOut = signBox.querySelector('.af-sign-typed');
    const nameBox = document.getElementById('sign-name');
    const syncTyped = () => {
      const on = typedTick && typedTick.checked;
      signBox.classList.toggle('is-typed', !!on);
      typedOut.textContent = (nameBox && nameBox.value.trim()) || 'Type your full name above';
      if (on && signData.getAttribute('aria-invalid') === 'true') setError(signData, check(signData));
    };
    if (typedTick) typedTick.addEventListener('change', syncTyped);
    if (nameBox) nameBox.addEventListener('input', syncTyped);
    window.addEventListener('resize', sizePad);
  }

  // Today's date in the declaration
  const dateBox = document.getElementById('sign-date');
  if (dateBox && !dateBox.value) {
    const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    dateBox.value = d.toISOString().slice(0, 10);
  }

  // A choice picked from the link: <select data-param="service"> + apply-other-services.html?service=tanks,
  // <select data-param="fuel"> + bulk-fuel-quote.html?fuel=kerosene
  form.querySelectorAll('select[data-param]').forEach(sel => {
    const want = params.get(sel.dataset.param);
    if (want && [...sel.options].some(o => o.value === want)) sel.value = want;
  });
  // Dates that can't be in the past (data-check="future", e.g. the delivery date on the bulk fuel quote)
  form.querySelectorAll('input[data-check="future"]').forEach(inp => { inp.min = todayISO(); });

  /* ---------- Moving between steps ---------- */
  const show = (n, focus = true) => {
    current = n; reached = Math.max(reached, n);
    steps.forEach((s, i) => { const on = i === n - 1; s.hidden = !on; s.classList.toggle('is-active', on); });
    stepper.forEach((li, i) => {
      const k = i + 1, btn = li.querySelector('button');
      li.classList.toggle('is-current', k === n);
      li.classList.toggle('is-done', k < n || (k < reached && k !== n));
      btn.disabled = k === n || k > reached;
      if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (progress) progress.style.width = (steps.length > 1 ? (n - 1) / (steps.length - 1) * 100 : 0) + '%';
    if (backBtn) backBtn.hidden = n === 1;
    nextLabel.textContent = n === steps.length ? submitText : 'Continue';
    if (n === steps.length) requestAnimationFrame(sizePad);
    if (focus) {
      const top = card.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * .6) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
      steps[n - 1].querySelector('legend .title').focus({ preventScroll: true });
    }
  };
  stepper.forEach((li, i) => li.querySelector('button').addEventListener('click', () => show(i + 1)));
  if (backBtn) backBtn.addEventListener('click', () => show(current - 1));

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateStep(current)) return;
    if (current < steps.length) { show(current + 1); return; }
    submit();
  });

  /* ---------- Sending (forms with data-endpoint, e.g. the fuel card form → /api/apply-fuel-card) ---------- */
  const endpoint = form.dataset.endpoint;
  let sending = false;
  let sendErr = null;
  if (endpoint) {
    sendErr = document.createElement('div');
    sendErr.className = 'af-send-err'; sendErr.setAttribute('role', 'alert'); sendErr.tabIndex = -1; sendErr.hidden = true;
    form.insertBefore(sendErr, form.querySelector('.fbf-nav'));
  }
  // The drawn signature as a JPEG on white (small, and easy to put in the PDF)
  const signatureJpeg = () => {
    const c = signBox.querySelector('canvas');
    const k = Math.min(1, 900 / c.width);
    const out = document.createElement('canvas');
    out.width = Math.round(c.width * k); out.height = Math.round(c.height * k);
    const x = out.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, out.width, out.height);
    x.drawImage(c, 0, 0, out.width, out.height);
    return out.toDataURL('image/jpeg', 0.85);
  };
  const setSending = on => {
    sending = on;
    nextBtn.disabled = on; nextBtn.classList.toggle('is-sending', on);
    if (backBtn) backBtn.disabled = on;
    nextLabel.textContent = on ? 'Sending…' : submitText;
  };
  async function post() {
    const data = {};
    new FormData(form).forEach((v, k) => {                // switched-off boxes are left out
      v = typeof v === 'string' ? v : '';
      data[k] = k in data ? [].concat(data[k], v) : v;   // several ticked boxes with one name (e.g. RDCO uses) become a list
    });
    data.signature = (signBox && ink && !(typedTick && typedTick.checked)) ? signatureJpeg() : '';
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      return { ok: res.ok && out.ok === true, reference: out.reference || '', problems: out.problems || [] };
    } catch (err) { return { ok: false, problems: [] }; }
  }
  const showSendError = problems => {
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    sendErr.innerHTML = problems.length
      ? '<strong>Please check these answers and try again:</strong><ul>' + problems.slice(0, 8).map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>'
      : 'Sorry, your application couldn&rsquo;t be sent just now. Please try again, or call us on <a href="tel:01376574410">01376 574 410</a> or email <a href="mailto:info@fuelogic.co.uk">info@fuelogic.co.uk</a>.';
    sendErr.hidden = false;
    sendErr.scrollIntoView({ block: 'center', behavior: 'smooth' });
    sendErr.focus({ preventScroll: true });
  };

  async function submit() {
    if (sending) return;
    // Check every step once more (e.g. a box cleared after moving on) and go back to the first problem
    for (let n = 1; n <= steps.length; n++) {
      if (!validateStep(n, false)) { show(n, false); validateStep(n); return; }
    }

    let reference = '';
    if (endpoint) {                                   // send it; the thank-you panel only shows once the email has gone
      sendErr.hidden = true;
      setSending(true);
      const result = await post();
      setSending(false);
      if (!result.ok) { showSendError(result.problems); return; }   // their answers stay in the form
      reference = result.reference;
    }
    /* Forms without data-endpoint aren't connected yet: they only show the thank-you panel. */

    sent = true;
    const refLine = document.getElementById('f-done-ref');
    if (refLine && reference) { refLine.textContent = 'Your reference: ' + reference; refLine.hidden = false; }
    const nameEl = form.querySelector('[data-first-name]');
    const first = nameEl ? (nameEl.value.trim().split(/\s+/)[0] || '') : '';
    const title = document.getElementById('f-done-title');
    title.textContent = first ? 'Thank you, ' + first + '!' : 'Thank you!';
    stepper.forEach(li => { li.classList.remove('is-current'); li.classList.add('is-done'); li.querySelector('button').disabled = true; });
    if (progress) progress.style.width = '100%';
    card.classList.add('is-done');
    form.hidden = true;
    document.getElementById('f-done').hidden = false;
    card.scrollIntoView({ block: 'start', behavior: 'smooth' });
    title.focus({ preventScroll: true });
  }

  // These are long forms: warn before leaving with unsent answers
  window.addEventListener('beforeunload', e => { if (dirty && !sent) { e.preventDefault(); e.returnValue = ''; } });

  applyConditions();
  show(1, false);
})();
