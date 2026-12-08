/* Fuelogic — FAQs page: accordion, "Expand all", topic filter and question search.
   Without JavaScript every answer is shown (the collapsed state is gated on html.js in css/faqs.css). */
(function () {
  'use strict';
  const items = [...document.querySelectorAll('.faq-item')];
  const groups = [...document.querySelectorAll('.faq-group')];
  if (!items.length) return;

  const countEl = document.querySelector('.faq-count');
  const expandBtn = document.querySelector('.faq-expand');
  const topicBtns = [...document.querySelectorAll('.faq-topics button')];
  const input = document.getElementById('faq-q');
  const empty = document.querySelector('.faq-empty');
  const emptyQ = document.querySelector('.faq-empty-q');
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---- Accordion
  const setOpen = (item, open) => {
    item.classList.toggle('open', open);
    item.querySelector('button').setAttribute('aria-expanded', String(open));
  };
  const syncExpand = () => {
    const shown = items.filter(i => !i.hidden);
    const all = shown.length > 0 && shown.every(i => i.classList.contains('open'));
    expandBtn.textContent = all ? 'Collapse all' : 'Expand all';
    expandBtn.setAttribute('aria-pressed', String(all));
  };
  items.forEach(item => {
    const q = item.querySelector('.q');
    item._q = q.textContent;
    item._hay = norm(item.textContent);
    item.querySelector('button').addEventListener('click', () => {
      setOpen(item, !item.classList.contains('open'));
      if (item.classList.contains('open') && history.replaceState) history.replaceState(null, '', '#' + item.id);
      syncExpand();
    });
  });
  expandBtn.addEventListener('click', () => {
    const open = expandBtn.getAttribute('aria-pressed') !== 'true';
    items.filter(i => !i.hidden).forEach(i => setOpen(i, open));
    syncExpand();
  });

  // ---- Topic filter + search
  let topic = 'all';
  const apply = () => {
    const words = norm(input.value).split(' ').filter(Boolean);
    let shown = 0;
    items.forEach(item => {
      const g = item.closest('.faq-group').dataset.topic;
      const match = (topic === 'all' || g === topic) && words.every(w => item._hay.includes(w));
      item.hidden = !match;
      if (match) shown++;
      // highlight the typed words in the question
      const q = item.querySelector('.q');
      if (words.length && match) {
        const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
        q.innerHTML = esc(item._q).replace(re, '<mark>$1</mark>');
      } else q.textContent = item._q;
    });
    groups.forEach(g => { g.hidden = !g.querySelector('.faq-item:not([hidden])'); });
    empty.hidden = shown > 0;
    if (!shown) emptyQ.textContent = input.value.trim() || (topicBtns.find(b => b.dataset.topic === topic) || {}).textContent;
    countEl.innerHTML = words.length || topic !== 'all'
      ? `Showing <strong>${shown}</strong> of ${items.length} questions`
      : `<strong>${items.length}</strong> questions`;
    syncExpand();
  };
  topicBtns.forEach(b => b.addEventListener('click', () => {
    topic = b.dataset.topic;
    topicBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
  let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(apply, 120); });
  input.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; apply(); } });
  document.querySelector('.faq-clear').addEventListener('click', () => {
    input.value = '';
    topic = 'all';
    topicBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.topic === 'all')));
    apply();
    input.focus();
  });

  // ---- Open a question linked by address (faqs.html#lost-stolen-card), including from the header search
  const openFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const item = id && document.getElementById(id);
    if (item && item.classList.contains('faq-item')) {
      if (item.hidden) { input.value = ''; topic = 'all'; topicBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.topic === 'all'))); apply(); }
      setOpen(item, true);
      syncExpand();
    }
  };
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();
