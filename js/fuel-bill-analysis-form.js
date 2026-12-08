/* Fuelogic — Fuel Bill Analysis request form (fuel-bill-analysis-form.html).
   Three steps, the same fields as the Wix form:
     1. Enter your details      — full name, company name, email, contact phone number
     2. Upload your current bills — one file, max 15MB, the same file types the Wix form accepts
     3. Additional information  — current supplier, payment terms, current credit limit, monthly spend (£)
   Each step is checked before moving on (messages under each box, focus moves to the first problem).

   SENDING: "Submit for analysis" posts every answer plus the bill (multipart form data) to the form's
   data-endpoint, /api/fuel-bill-analysis. The local server (serve.ps1 + server/fuel-bill-analysis-mail.ps1)
   checks it again and emails it from noreply@fuelogic.co.uk to the inbox in server/mail-settings.json, with the
   bill and a PDF copy of the request attached. The thank-you panel (with the reference) only shows once the
   email has gone; if sending fails, an error with the phone number and email shows and the answers stay put.
   On a different web host, the same endpoint has to exist there (see server/README.md). */
(function () {
  const form = document.getElementById('analysis-form');
  if (!form) return;

  const MAX_BYTES = 15 * 1024 * 1024;
  const steps = [...form.querySelectorAll('.fbf-step')];
  const stepper = [...document.querySelectorAll('.fbf-stepper li')];
  const progress = document.querySelector('.fbf-progress i');
  const backBtn = document.getElementById('f-back');
  const nextBtn = document.getElementById('f-next');
  const nextLabel = nextBtn.querySelector('span');
  const card = document.getElementById('analysis-form-card');
  let current = 1;
  let reached = 1;   // furthest step the visitor has got to (earlier steps can be revisited from the stepper)

  /* ---------- Messages ---------- */
  const setError = (input, msg) => {
    const err = document.getElementById(input.id + '-err');
    const field = input.closest('.fbf-field') || input.closest('.fbf-step');
    if (err) err.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (field) field.classList.toggle('has-error', !!msg);
  };

  const money = v => /^\d{1,3}(,?\d{3})*(\.\d{1,2})?$|^\d+(\.\d{1,2})?$/.test(v.replace(/\s/g, ''));
  const checks = {
    'f-name': v => v.trim().length >= 2 ? '' : 'Please enter your full name.',
    'f-company': v => v.trim() ? '' : 'Please enter your company name.',
    'f-email': v => !v.trim() ? 'Please enter your email address.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, e.g. name@company.co.uk.'),
    'f-phone': v => !v.trim() ? 'Please enter a contact phone number.' : ((v.replace(/\D/g, '').length >= 10 && /^[+\d][\d\s()-]*$/.test(v.trim())) ? '' : 'Please enter a valid phone number, e.g. 01376 574 410.'),
    'f-supplier': v => v.trim() ? '' : 'Please tell us who supplies your fuel now.',
    'f-terms': v => v.trim() ? '' : 'Please enter your payment terms.',
    'f-credit': v => !v.trim() ? 'Please enter your current credit limit.' : (money(v) ? '' : 'Please enter an amount in pounds, e.g. 5,000.'),
    'f-spend': v => !v.trim() ? 'Please enter your monthly fuel spend.' : (money(v) ? '' : 'Please enter an amount in pounds, e.g. 2,500.')
  };

  /* ---------- File upload ---------- */
  const fileInput = document.getElementById('f-file');
  const drop = document.getElementById('f-drop');
  const chip = document.getElementById('f-file-chip');
  const zone = drop.querySelector('.fbf-drop-zone');
  const allowed = fileInput.accept.split(',').map(s => s.trim().toLowerCase());
  let chosen = null;
  const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const checkFile = f => {
    if (!f) return 'Please upload a recent fuel bill.';
    const ext = '.' + (f.name.split('.').pop() || '').toLowerCase();
    if (!allowed.includes(ext)) return 'That file type isn’t supported. Please upload a PDF, Excel, Word, CSV or similar document.';
    if (f.size > MAX_BYTES) return 'That file is ' + fmtSize(f.size) + '. Please upload a file of 15MB or less.';
    return '';
  };
  const showFile = f => {
    const msg = checkFile(f);
    if (msg) { chosen = null; fileInput.value = ''; chip.hidden = true; zone.hidden = false; setError(fileInput, msg); return; }
    chosen = f;
    document.getElementById('f-file-name').textContent = f.name;
    document.getElementById('f-file-size').textContent = fmtSize(f.size);
    chip.hidden = false; zone.hidden = true; setError(fileInput, '');
  };
  fileInput.addEventListener('change', () => showFile(fileInput.files[0] || null));
  document.getElementById('f-file-remove').addEventListener('click', () => {
    chosen = null; fileInput.value = ''; chip.hidden = true; zone.hidden = false; fileInput.focus();
  });
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'dragend', 'drop'].forEach(ev => drop.addEventListener(ev, e => { if (ev !== 'dragleave' || !drop.contains(e.relatedTarget)) drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', e => {
    e.preventDefault();
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f) return;
    try { const dt = new DataTransfer(); dt.items.add(f); fileInput.files = dt.files; } catch (_) { /* older browsers: keep our own reference */ }
    showFile(f);
  });

  /* ---------- Validation per step ---------- */
  const validateStep = n => {
    const step = steps[n - 1];
    let firstBad = null;
    if (n === 2) {
      const msg = checkFile(chosen);
      setError(fileInput, msg);
      if (msg) firstBad = fileInput;
    } else {
      step.querySelectorAll('input').forEach(inp => {
        const msg = checks[inp.id] ? checks[inp.id](inp.value) : '';
        setError(inp, msg);
        if (msg && !firstBad) firstBad = inp;
      });
    }
    if (firstBad) { (firstBad === fileInput ? zone : firstBad).scrollIntoView({ block: 'center', behavior: 'smooth' }); firstBad.focus({ preventScroll: true }); }
    return !firstBad;
  };
  // Re-check a box as soon as it's fixed (and on leaving it, once it has been touched)
  form.querySelectorAll('.fbf-fields input').forEach(inp => {
    inp.addEventListener('input', () => { if (inp.getAttribute('aria-invalid') === 'true') setError(inp, checks[inp.id](inp.value)); });
    inp.addEventListener('blur', () => { if (inp.value.trim()) setError(inp, checks[inp.id](inp.value)); });
  });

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
    progress.style.width = ((n - 1) / (steps.length - 1) * 100) + '%';
    backBtn.hidden = n === 1;
    nextLabel.textContent = n === steps.length ? 'Submit for analysis' : 'Continue';
    if (focus) {
      const top = card.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * .6) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
      steps[n - 1].querySelector('legend .title').focus({ preventScroll: true });
    }
  };
  stepper.forEach((li, i) => li.querySelector('button').addEventListener('click', () => show(i + 1)));
  backBtn.addEventListener('click', () => show(current - 1));

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateStep(current)) return;
    if (current < steps.length) { show(current + 1); return; }
    submit();
  });

  function submit() {
    // Check every step once more (e.g. a box cleared after moving on) and go back to the first problem
    for (let n = 1; n <= steps.length; n++) {
      steps[n - 1].hidden = false;
      const ok = validateStep(n);
      steps[n - 1].hidden = n !== current;
      if (!ok) { show(n, false); validateStep(n); return; }
    }

    send();
  }

  /* ---------- Sending (answers + bill) to the server, which emails them ---------- */
  const sendErr = document.getElementById('f-send-err');
  let sending = false;
  async function send() {
    if (sending) return;
    sending = true;
    sendErr.hidden = true;
    nextBtn.classList.add('is-sending');
    nextBtn.setAttribute('aria-disabled', 'true');
    nextLabel.textContent = 'Sending…';
    backBtn.disabled = true;

    const data = new FormData();
    ['fullName', 'companyName', 'email', 'phone', 'currentSupplier', 'paymentTerms', 'creditLimit', 'monthlySpend', 'website']
      .forEach(n => data.append(n, form.elements[n] ? form.elements[n].value.trim() : ''));
    data.append('fuelBill', chosen, chosen.name);

    let reference = '';
    let ok = false;
    try {
      const res = await fetch(form.dataset.endpoint || '/api/fuel-bill-analysis', { method: 'POST', body: data });
      const out = await res.json().catch(() => ({}));
      ok = res.ok && out.ok === true;
      reference = out.reference || '';
    } catch (err) { ok = false; }

    sending = false;
    nextBtn.classList.remove('is-sending');
    nextBtn.removeAttribute('aria-disabled');
    nextLabel.textContent = 'Submit for analysis';
    backBtn.disabled = false;
    if (!ok) { sendErr.hidden = false; sendErr.focus(); return; }
    finish(reference);
  }

  function finish(reference) {
    if (reference) { document.getElementById('f-ref-num').textContent = reference; document.getElementById('f-ref').hidden = false; }
    const first = (document.getElementById('f-name').value.trim().split(/\s+/)[0] || '');
    document.getElementById('f-done-title').textContent = first ? 'Thank you, ' + first + '!' : 'Thank you!';
    stepper.forEach(li => { li.classList.remove('is-current'); li.classList.add('is-done'); li.querySelector('button').disabled = true; });
    progress.style.width = '100%';
    card.classList.add('is-done');
    form.hidden = true;
    const done = document.getElementById('f-done');
    done.hidden = false;
    card.scrollIntoView({ block: 'start', behavior: 'smooth' });
    document.getElementById('f-done-title').focus({ preventScroll: true });
  }

  show(1, false);
})();
