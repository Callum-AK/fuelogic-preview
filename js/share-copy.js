/* Share copy only (added by make-share-copy.ps1 - not part of the working site).
   This copy has no server, so the forms can't send. Their requests are answered here with "ok" so visitors see the
   normal thank-you screen, and nothing is sent anywhere. A small label tells people it's a preview. */
(function () {
  'use strict';
  const realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/(^|\/)api\//.test(url)) {
      return new Promise(r => setTimeout(r, 600)).then(() =>
        new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return realFetch ? realFetch(input, init) : Promise.reject(new Error('fetch unavailable'));
  };
  document.addEventListener('DOMContentLoaded', () => {
    const tag = document.createElement('div');
    tag.textContent = 'Preview copy \u00b7 forms don\u2019t send';
    tag.setAttribute('role', 'note');
    tag.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2500;padding:6px 12px;border-radius:999px;' +
      'background:rgba(8,39,95,.88);color:#fff;font:600 12px/1.2 "Nunito Sans",Arial,sans-serif;letter-spacing:.02em;' +
      'box-shadow:0 4px 14px rgba(0,0,0,.18);pointer-events:none';
    document.body.appendChild(tag);
  });
})();
