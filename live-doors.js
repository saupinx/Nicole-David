(() => {
  'use strict';
  const root = document.documentElement;
  const intro = document.getElementById('door-intro');
  const invitation = document.querySelector('.invitation');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!intro || !invitation || location.hash || reduced.matches || scrollY > 20) {
    root.classList.remove('door-pending'); return;
  }
  let finished = false, timer;
  function finish(focus = false) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    intro.hidden = true;
    invitation.inert = false;
    root.classList.remove('door-lock', 'door-pending');
    if (focus) document.querySelector('.header-bar .brand')?.focus({preventScroll:true});
  }
  intro.querySelector('.door-skip').addEventListener('click', () => finish(true));
  intro.addEventListener('animationend', e => { if (e.animationName === 'door-stage-exit') finish(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !finished) finish(true); });
  window.addEventListener('pagehide', () => finish(), {once:true});
  reduced.addEventListener?.('change', e => { if (e.matches) finish(); });
  const images = [...intro.querySelectorAll('img')];
  // Fail open on missing or slow assets. Never replace the document with a screenshot.
  timer = setTimeout(finish, 2500);
  function start() {
    if (finished || scrollY > 20 || reduced.matches || images.some(img => !img.naturalWidth)) { finish(); return; }
    clearTimeout(timer);
    intro.hidden = false;
    invitation.inert = true;
    root.classList.add('door-lock');
    intro.classList.add('is-opening');
    root.classList.remove('door-pending');
    timer = setTimeout(finish, 3700);
  }
  Promise.all(images.map(img => img.decode ? img.decode() : new Promise((resolve,reject) => {
    if (img.complete) return img.naturalWidth ? resolve() : reject();
    img.addEventListener('load',resolve,{once:true}); img.addEventListener('error',reject,{once:true});
  }))).then(start, () => finish());
})();
