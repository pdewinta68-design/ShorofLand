(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const currentContent = () => document.querySelector('#portal-root') || document.querySelector('#main') || document.querySelector('main');
  const safeHTML = (html) => String(html || '').slice(0, 90000);
  function turn(oldHTML) {
    if (reduce || !oldHTML || !document.body) return;
    const stage = document.createElement('div');
    stage.className = 'book-turn-stage';
    stage.setAttribute('aria-hidden', 'true');
    const sheet = document.createElement('div');
    sheet.className = 'book-turn-sheet';
    const front = document.createElement('div');
    front.className = 'book-turn-front';
    front.innerHTML = safeHTML(oldHTML);
    const back = document.createElement('div');
    back.className = 'book-turn-back';
    sheet.append(front, back);
    stage.append(sheet);
    document.body.append(stage);
    window.setTimeout(() => stage.remove(), 820);
  }
  function change(render) {
    const target = currentContent();
    const old = target ? target.innerHTML : '';
    render();
    turn(old);
  }
  function navigate(url) {
    try { sessionStorage.setItem('shorof-book-arrival', '1'); } catch (_) {}
    const target = currentContent();
    turn(target ? target.innerHTML : '');
    window.setTimeout(() => { window.location.assign(url); }, reduce ? 0 : 570);
  }
  window.ShoroBookTurn = { turn, change, navigate };

  // The handler is registered before arena/app.js. Save the previous page before
  // its hashchange handler replaces the game view, then animate that page away.
  window.addEventListener('hashchange', () => {
    const target = currentContent();
    const old = target ? target.innerHTML : '';
    try { localStorage.setItem('shorof-last-route', window.location.hash || ''); } catch (_) {}
    queueMicrotask(() => turn(old));
  });

  // Animate only same-origin full-page links. Hash-only navigation is handled above.
  document.addEventListener('click', (event) => {
    const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || link.target === '_blank' || link.hasAttribute('download') || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    let target;
    try { target = new URL(link.href, window.location.href); } catch (_) { return; }
    if (target.origin !== window.location.origin) return;
    if (target.pathname === window.location.pathname && target.search === window.location.search) return;
    if (link.hasAttribute('data-no-book-turn')) return;
    event.preventDefault();
    navigate(target.href);
  }, true);

  document.addEventListener('DOMContentLoaded', () => {
    try {
      if (sessionStorage.getItem('shorof-book-arrival') === '1') {
        sessionStorage.removeItem('shorof-book-arrival');
        const target = currentContent();
        if (target && !reduce) {
          target.classList.add('book-page-arrival');
          window.setTimeout(() => target.classList.remove('book-page-arrival'), 760);
        }
      }
      if (window.location.hash) localStorage.setItem('shorof-last-route', window.location.hash);
    } catch (_) {}
  });
})();
