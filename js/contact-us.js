/* Fuelogic — Contact us form (contact-us.html).
   Same fields as the Wix contact form: first name*, last name*, business name*, email*, telephone*,
   full address, postcode and message (* = required), plus an optional "what's it about?" choice.
   Each box is checked when the visitor leaves it and again on submit (message under the box, focus
   moves to the first problem). Also shows whether the office is open right now (UK time).

   SENDING: Submit posts the answers as JSON to /api/contact (handled by serve.ps1 + server/contact-mail.ps1),
   which emails them to the inbox in server/mail-settings.json with a PDF copy attached. The thank-you
   panel only shows once the server says the email went; otherwise an error with phone/email shows
   and the visitor's answers stay in the boxes. See server/README.md. */
(function () {
  'use strict';
  const form = document.getElementById('cu-form');
  if (!form) return;
  const card = document.getElementById('contact-form');
  const done = document.getElementById('cu-done');
  const formWrap = card.querySelector('.cu-form-wrap');
  const submitBtn = form.querySelector('.cu-submit');

  /* ---------- Checks ---------- */
  const checks = {
    'c-first': v => v.trim() ? '' : 'Please enter your first name.',
    'c-last': v => v.trim() ? '' : 'Please enter your last name.',
    'c-business': v => v.trim() ? '' : 'Please enter your business name.',
    'c-email': v => !v.trim() ? 'Please enter your email address.'
      : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, e.g. name@company.co.uk.'),
    'c-phone': v => !v.trim() ? 'Please enter a telephone number.'
      : ((v.replace(/\D/g, '').length >= 10 && /^[+\d][\d\s()-]*$/.test(v.trim())) ? '' : 'Please enter a valid phone number, e.g. 01376 574 410.'),
    'c-postcode': v => !v.trim() || /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v.trim()) ? '' : 'Please check the postcode, e.g. CO5 9BP.'
  };

  const setState = (input, msg) => {
    const field = input.closest('.cu-field');
    const err = document.getElementById(input.id + '-err');
    if (err) err.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    field.classList.toggle('has-error', !!msg);
    field.classList.toggle('is-ok', !msg && !!input.value.trim());
  };
  const check = input => { const msg = checks[input.id](input.value); setState(input, msg); return !msg; };

  Object.keys(checks).forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('blur', () => { if (input.value.trim() || input.closest('.cu-field').classList.contains('has-error')) check(input); });
    input.addEventListener('input', () => { if (input.closest('.cu-field').classList.contains('has-error')) check(input); });
  });

  // Postcodes look tidier in capitals
  const postcode = document.getElementById('c-postcode');
  postcode.addEventListener('blur', () => { postcode.value = postcode.value.trim().toUpperCase().replace(/\s+/g, ' '); });

  /* ---------- Message counter ---------- */
  const msg = document.getElementById('c-message');
  const count = document.querySelector('#c-message-count span');
  const updateCount = () => { count.textContent = msg.value.length; };
  msg.addEventListener('input', updateCount);

  /* ---------- Submit ---------- */
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(checks).map(id => document.getElementById(id)).filter(input => !check(input));
    if (bad.length) { bad[0].focus(); return; }
    send();
  });

  const sendErr = document.getElementById('cu-send-err');
  const val = id => document.getElementById(id).value.trim();
  let sending = false;

  async function send() {
    if (sending) return;
    sending = true;
    sendErr.hidden = true;
    submitBtn.classList.add('is-sending');
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Sending…';

    const topic = form.querySelector('input[name="topic"]:checked');
    const payload = {
      topic: topic ? topic.value : 'General enquiry',
      firstName: val('c-first'), lastName: val('c-last'), businessName: val('c-business'),
      email: val('c-email'), telephone: val('c-phone'), fullAddress: val('c-address'),
      postcode: val('c-postcode'), message: msg.value.trim(),
      website: form.elements.website ? form.elements.website.value : ''
    };

    let ok = false;
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const out = await res.json().catch(() => ({}));
      ok = res.ok && out.ok === true;
    } catch (err) { ok = false; }

    sending = false;
    submitBtn.classList.remove('is-sending');
    submitBtn.disabled = false;
    submitBtn.querySelector('span').textContent = 'Submit';

    if (!ok) {                                         // keep their answers; offer other ways to reach us
      sendErr.hidden = false;
      sendErr.focus({ preventScroll: true });
      sendErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    done.querySelector('.cu-done-name').textContent = payload.firstName ? ', ' + payload.firstName : '';
    formWrap.hidden = true;
    done.hidden = false;
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    done.querySelector('h2').focus({ preventScroll: true });
  }

  done.querySelector('.cu-again').addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('.cu-field').forEach(f => f.classList.remove('has-error', 'is-ok'));
    form.querySelectorAll('.cu-err').forEach(p => { p.textContent = ''; });
    updateCount();
    sendErr.hidden = true;
    done.hidden = true;
    formWrap.hidden = false;
    document.getElementById('c-first').focus();
  });

  /* ---------- Open now? (Mon–Fri 9am–5:30pm, UK time) ---------- */
  const badge = document.querySelector('.cu-open-now');
  if (badge) {
    const update = () => {
      let day, mins;
      try {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
        const get = t => (parts.find(p => p.type === t) || {}).value;
        day = get('weekday'); mins = (+get('hour')) * 60 + (+get('minute'));
      } catch (err) { return; }
      const weekday = !/Sat|Sun/.test(day);
      const open = weekday && mins >= 9 * 60 && mins < 17 * 60 + 30;
      badge.classList.toggle('is-open', open);
      badge.querySelector('.txt').textContent = open ? 'Open now – call us on 01376 574 410'
        : (weekday && mins < 9 * 60 ? 'Closed – we open at 9am today' : 'Closed – leave us a message and we\'ll reply');
      badge.hidden = false;
    };
    update();
    setInterval(update, 60 * 1000);
  }
})();
