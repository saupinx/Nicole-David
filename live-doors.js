(() => {
  'use strict';
  const root = document.documentElement;
  const intro = document.getElementById('door-intro');
  const invitation = document.querySelector('.invitation');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!intro || !invitation || !root.classList.contains('door-pending') || location.hash || reduced.matches || scrollY > 20) {
    root.classList.remove('door-pending', 'door-lock'); return;
  }
  let finished = false, timer;
  function finish(focus = false) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    intro.hidden = true;
    intro.classList.remove('is-ready', 'is-opening');
    invitation.inert = false;
    root.classList.remove('door-lock', 'door-pending');
    if (focus) document.querySelector('.header-bar .brand')?.focus({preventScroll:true});
  }
  invitation.inert = true;
  root.classList.add('door-lock');
  intro.querySelector('.door-skip').addEventListener('click', () => finish(true));
  intro.addEventListener('animationend', e => { if (e.animationName === 'door-stage-exit') finish(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !finished) finish(true); });
  window.addEventListener('pagehide', () => finish(), {once:true});
  reduced.addEventListener?.('change', e => { if (e.matches) finish(); });
  const images = [...intro.querySelectorAll('img')];
  timer = setTimeout(finish, 4000);
  function start() {
    if (finished || !root.classList.contains('door-pending') || scrollY > 20 || reduced.matches || images.some(img => !img.naturalWidth)) { finish(); return; }
    intro.hidden = false;
    intro.classList.add('is-ready');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (finished) return;
      // Closed doors have been painted before the live page is revealed.
      setTimeout(() => {
        if (finished) return;
        clearTimeout(timer);
        intro.classList.add('is-opening');
        root.classList.remove('door-pending');
        timer = setTimeout(finish, 3200);
      }, 180);
    }));
  }
  Promise.all(images.map(img => img.decode ? img.decode() : new Promise((resolve,reject) => {
    if (img.complete) return img.naturalWidth ? resolve() : reject();
    img.addEventListener('load',resolve,{once:true}); img.addEventListener('error',reject,{once:true});
  }))).then(start, () => finish());
})();
