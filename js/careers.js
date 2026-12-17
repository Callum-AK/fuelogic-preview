/* Fuelogic — Careers page (careers.html)
   - Team filter (All / Sales / Accounts) with live counts
   - "View details" opens a vacancy's full description; careers.html#<vacancy-id> opens it on arrival
   - "Apply" on a vacancy picks that role in the form and takes you there
   - Application form: required fields, email check, CV upload (PDF/Word, max 15MB, drag & drop)

   - Sending: posts the answers + CV (multipart) to /api/careers; serve.ps1 + server/careers-mail.ps1 email them
     from noreply@fuelogic.co.uk to the inbox in server/mail-settings.json, with the CV and a PDF copy attached.  */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_MB = 15;
  const OK_TYPES = /\.(pdf|docx?)$/i;

  // ---------------------------------------------------------------- banner board
  // Highlights one role at a time on the hero's "Now hiring" board; pauses while the pointer is on it.
  const board = $('.cr-board');
  if (board && !reduce) {
    const rows = $$('.cr-board-list a', board);
    let i = -1, paused = false;
    const clear = () => rows.forEach(r => r.classList.remove('is-hot'));
    const step = () => { if (paused || document.hidden) return; clear(); i = (i + 1) % rows.length; rows[i].classList.add('is-hot'); };
    board.addEventListener('pointerenter', () => { paused = true; clear(); });
    board.addEventListener('pointerleave', () => { paused = false; });
    setTimeout(() => { step(); setInterval(step, 2600); }, 2200);
  }

  const jobs = $$('.cr-job');

  // ---------------------------------------------------------------- filter
  const filterBtns = $$('.cr-filter button');
  const countFor = team => jobs.filter(j => team === 'all' || j.dataset.team === team).length;
  filterBtns.forEach(b => { const n = b.querySelector('.n'); if (n) n.textContent = countFor(b.dataset.filter); });
  document.querySelectorAll('[data-count-roles]').forEach(el => { el.textContent = jobs.length; });
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    const team = btn.dataset.filter;
    filterBtns.forEach(b => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    jobs.forEach((j, i) => {
      const show = team === 'all' || j.dataset.team === team;
      j.classList.toggle('is-hidden', !show);
      if (show && !reduce) j.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: i * 60, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
    });
  }));

  // ---------------------------------------------------------------- details
  function setOpen(job, open) {
    const btn = $('.cr-toggle', job);
    job.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.textContent = open ? 'Hide details ' : 'View details ';
    $('.cr-job-more', job).inert = !open;
  }
  jobs.forEach(job => {
    setOpen(job, false);
    $('.cr-toggle', job).addEventListener('click', () => setOpen(job, !job.classList.contains('is-open')));
  });
  // Arriving on careers.html#trainee-sales-executive (e.g. from search) opens that vacancy
  const openFromHash = () => {
    const job = jobs.find(j => '#' + j.id === location.hash);
    if (!job) return;
    if (job.classList.contains('is-hidden')) filterBtns[0] && filterBtns[0].click();
    setOpen(job, true);
    job.classList.remove('is-flash'); void job.offsetWidth; job.classList.add('is-flash');
  };
  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  // ---------------------------------------------------------------- form
  const form = $('#careers-form');
  if (!form) return;
  const card = $('#apply-form-card');
  const done = $('.cr-done', card);
  const role = $('#c-role');
  const fileInput = $('#c-cv');
  const drop = $('#c-drop');
  const fileCard = $('.cr-file', drop);
  const zone = $('.cr-drop-zone', drop);
  let cvFile = null;

  // Apply buttons: choose the role, glide to the form, focus the first empty field
  $$('.cr-apply').forEach(a => a.addEventListener('click', ev => {
    ev.preventDefault();
    role.value = a.dataset.role;
    role.dispatchEvent(new Event('change'));
    if (!done.hidden) { done.hidden = true; form.hidden = false; }
    card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    const first = $$('input:not([type=file])', form).find(i => !i.value) || $('#c-first');
    setTimeout(() => first.focus({ preventScroll: true }), reduce ? 0 : 650);
    history.replaceState(null, '', '#apply');
  }));
  role.addEventListener('change', () => { role.parentElement.classList.toggle('is-set', !!role.value); if (role.value) clearError(role); });

  // Errors
  const fieldOf = el => el.closest('.cr-field');
  function showError(el, msg) { const f = fieldOf(el); f.classList.add('has-error'); $('.cr-err', f).textContent = msg; (el.type === 'file' ? fileInput : el).setAttribute('aria-invalid', 'true'); }
  function clearError(el) { const f = fieldOf(el); f.classList.remove('has-error'); $('.cr-err', f).textContent = ''; (el.type === 'file' ? fileInput : el).removeAttribute('aria-invalid'); }
  $$('input:not([type=file])', form).forEach(i => i.addEventListener('input', () => { if (fieldOf(i).classList.contains('has-error')) validate(i); }));

  const RULES = {
    'c-first': v => v ? '' : 'Please enter your first name.',
    'c-last': v => v ? '' : 'Please enter your last name.',
    'c-role': v => v ? '' : 'Please choose the role you are applying for.',
    'c-email': v => !v ? 'Please enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address, e.g. name@company.co.uk.',
    'c-phone': v => !v ? 'Please enter your telephone number.' : v.replace(/[^\d]/g, '').length >= 10 ? '' : 'Please enter a valid telephone number.'
  };
  function validate(el) {
    const msg = RULES[el.id](el.value.trim());
    msg ? showError(el, msg) : clearError(el);
    return !msg;
  }

  // CV upload
  const fmtSize = b => b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1024 / 1024).toFixed(1) + ' MB';
  function takeFile(f) {
    if (!f) return;
    if (!OK_TYPES.test(f.name)) { showError(fileInput, 'Please upload your CV as a PDF or Word document.'); return; }
    if (f.size > MAX_MB * 1024 * 1024) { showError(fileInput, `That file is ${fmtSize(f.size)}. Please upload a CV under ${MAX_MB}MB.`); return; }
    cvFile = f;
    clearError(fileInput);
    $('.cr-file-name', fileCard).textContent = f.name;
    $('.cr-file-size', fileCard).textContent = fmtSize(f.size) + ' · ready to send';
    zone.hidden = true; fileCard.hidden = false;
  }
  fileInput.addEventListener('change', () => takeFile(fileInput.files[0]));
  $('.remove', fileCard).addEventListener('click', () => {
    cvFile = null; fileInput.value = '';
    fileCard.hidden = true; zone.hidden = false; fileInput.focus();
  });
  ['dragenter', 'dragover'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('is-over'); }));
  zone.addEventListener('drop', e => takeFile(e.dataTransfer.files[0]));

  // Submit
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const fields = ['c-first', 'c-last', 'c-role', 'c-email', 'c-phone'].map(id => $('#' + id));
    const bad = fields.filter(el => !validate(el));
    if (!cvFile) { showError(fileInput, 'Please upload your CV.'); bad.push(fileInput); }
    if (bad.length) {
      const first = bad[0];
      fieldOf(first).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      (first === fileInput ? zone : first).focus({ preventScroll: true });
      if (first === fileInput) fileInput.focus({ preventScroll: true });
      return;
    }
    submitApplication();
  });

  // Sending: the answers + CV go to the local server (serve.ps1 → server/careers-mail.ps1), which emails them
  // with the CV and a PDF copy of the application attached.
  const submitBtn = $('.cr-submit', form);
  const submitLabel = $('span', submitBtn);
  const sendErr = $('#c-send-err');
  let sending = false;
  async function submitApplication() {
    if (sending) return;
    sending = true;
    sendErr.hidden = true;
    submitBtn.classList.add('is-sending'); submitBtn.setAttribute('aria-disabled', 'true');
    submitLabel.textContent = 'Sending…';

    const data = new FormData();
    ['first_name', 'last_name', 'role', 'email', 'phone', 'website']
      .forEach(n => data.append(n, form.elements[n] ? form.elements[n].value.trim() : ''));
    data.append('cv', cvFile, cvFile.name);

    let ok = false, reference = '';
    try {
      const res = await fetch(form.dataset.endpoint || '/api/careers', { method: 'POST', body: data });
      const out = await res.json().catch(() => ({}));
      ok = res.ok && out.ok === true;
      reference = out.reference || '';
    } catch (err) { ok = false; }

    sending = false;
    submitBtn.classList.remove('is-sending'); submitBtn.removeAttribute('aria-disabled');
    submitLabel.textContent = 'Submit application';
    if (!ok) { sendErr.hidden = false; sendErr.focus(); return; }       // their answers and CV stay in the form
    showDone(reference);
  }

  function showDone(reference) {
    const ref = $('.cr-done-ref', done);
    $('strong', ref).textContent = reference; ref.hidden = !reference;
    $('.cr-done-role', done).textContent = role.value ? ' for ' + role.value : '';
    form.hidden = true; done.hidden = false;
    card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    $('h3', done).focus({ preventScroll: true });
  }
  $('.cr-link', done).addEventListener('click', () => {
    form.reset(); cvFile = null; fileCard.hidden = true; zone.hidden = false; role.parentElement.classList.remove('is-set');
    form.hidden = false; done.hidden = true;
  });
})();
