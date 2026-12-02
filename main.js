'use strict';

const config = window.WEDDING_CONFIG || {};
const root = document.documentElement;
const themeSwitch = document.getElementById('theme-switch');
const themeLabel = document.getElementById('theme-label');

function setTheme(night) {
  const theme = night ? 'moonlight' : 'daylight';
  root.dataset.theme = theme;
  root.classList.add(night ? 'seen-night' : 'seen-day');
  const next = night ? 'Switch to daylight mode' : 'Switch to moonlight mode';
  themeSwitch.setAttribute('aria-pressed', String(night));
  themeSwitch.setAttribute('aria-label', next);
  themeSwitch.title = next;
  themeLabel.textContent = night ? 'Daylight' : 'Moonlight';
  document.querySelector('meta[name="theme-color"]').content = night ? '#211f2e' : '#f4e9db';
  try { localStorage.setItem('nd-theme', theme); } catch (error) { /* Private browsing. */ }
}
setTheme(root.dataset.theme === 'moonlight');
themeSwitch.addEventListener('click', () => setTheme(root.dataset.theme !== 'moonlight'));

const menu = document.getElementById('header-menu');
const menuButton = document.getElementById('menu-toggle');
const navigation = document.getElementById('navigation');
function closeMenu() { menu.open = false; }
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('click', event => {
  if (menu.open && !menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (menu.open && event.key === 'Escape') {
    closeMenu();
    menuButton.focus();
  }
});
menu.addEventListener('focusout', event => {
  if (event.relatedTarget && !menu.contains(event.relatedTarget)) closeMenu();
});
window.addEventListener('pageshow', closeMenu);

const weddingTime = Date.parse('2027-09-15T16:00:00+02:00');
const counter = ['days', 'hours', 'minutes', 'seconds'].map(id => document.getElementById(id));
function tick() {
  const seconds = Math.max(0, Math.floor((weddingTime - Date.now()) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  counter.forEach((entry, index) => { entry.textContent = String(values[index]).padStart(2, '0'); });
}
let clock;
function syncClock() {
  clearInterval(clock);
  if (!document.hidden) {
    tick();
    clock = setInterval(tick, 1000);
  }
}
syncClock();
document.addEventListener('visibilitychange', syncClock);

for (const group of ['bank', 'zelle']) {
  document.querySelectorAll('[data-' + group + ']').forEach(element => {
    const key = element.dataset[group];
    element.textContent = (config[group] && config[group][key]) || 'To be provided';
  });
}

const form = document.getElementById('rsvp-form');
const guestFields = document.getElementById('guest-fields');
const statusMessage = document.getElementById('form-status');
const submit = form.querySelector('button[type="submit"]');

function syncGuest() {
  const declined = form.elements.attendance.value === 'Regretfully declines';
  guestFields.hidden = declined;
  guestFields.querySelectorAll('input,select,textarea').forEach(field => { field.disabled = declined; });
}
form.addEventListener('change', syncGuest);
window.addEventListener('pageshow', syncGuest);
syncGuest();

let previousPayload = '';
let requestId = '';
function makeRequestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), value => value.toString(16).padStart(2, '0')).join('');
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  if (!config.appsScriptUrl) {
    statusMessage.textContent = 'RSVP is not connected yet. Your response has not been sent.';
    return;
  }
  const body = new URLSearchParams(new FormData(form));
  const payload = body.toString();
  submit.disabled = true;
  statusMessage.textContent = 'Sending…';
  let timeout;
  try {
    if (payload !== previousPayload || !requestId) {
      requestId = makeRequestId();
      previousPayload = payload;
    }
    body.set('requestId', requestId);
    const controller = new AbortController();
    timeout = setTimeout(() => controller.abort(), 25000);
    const response = await fetch(config.appsScriptUrl, {method: 'POST', body, credentials: 'omit', signal: controller.signal});
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error('RSVP not confirmed');

    statusMessage.textContent = 'Thank you! Your RSVP has been received.';
    if (new URLSearchParams(new FormData(form)).toString() === payload) {
      form.reset();
      syncGuest();
    }
    previousPayload = '';
    requestId = '';
  } catch (error) {
    statusMessage.textContent = 'Your response could not be confirmed. You may retry without changing your answers, or contact Nicole & David.';
  } finally {
    clearTimeout(timeout);
    submit.disabled = false;
  }
});
form.hidden = false;
document.getElementById('rsvp-availability').hidden = true;

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('art-arrived');
        observer.unobserve(entry.target);
      }
    }
  }, {threshold: .15});
  document.querySelectorAll('.chapter .art:not(.corner), .chapter-divider img').forEach(element => observer.observe(element));
}
