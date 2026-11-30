'use strict';
const config=window.WEDDING_CONFIG;
const root=document.documentElement;
const toggle=document.getElementById('theme-switch');
const label=document.getElementById('theme-label');
function setTheme(night){root.dataset.theme=night?'moonlight':'daylight';toggle.setAttribute('aria-pressed',String(night));const next=night?'Switch to daylight mode':'Switch to moonlight mode';toggle.setAttribute('aria-label',next);toggle.title=next;label.textContent=night?'Daylight':'Moonlight';document.querySelector('meta[name="theme-color"]').content=night?'#211f2e':'#f4e9db';try{localStorage.setItem('nd-theme',root.dataset.theme);}catch{}}
let initialNight=false;try{initialNight=localStorage.getItem('nd-theme')==='moonlight';}catch{}setTheme(initialNight);
toggle.addEventListener('click',()=>{setTheme(root.dataset.theme!=='moonlight');});
const menu=document.getElementById('menu-toggle'),nav=document.getElementById('navigation');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');}
menu.addEventListener('click',()=>{if(nav.classList.contains('open'))closeMenu();else{nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close navigation');}});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const target=Date.parse('2027-09-15T18:00:00+02:00');
function tick(){const s=Math.max(0,Math.floor((target-Date.now())/1000));const vals={days:Math.floor(s/86400),hours:Math.floor(s/3600)%24,minutes:Math.floor(s/60)%60,seconds:s%60};for(const [id,v] of Object.entries(vals))document.getElementById(id).textContent=String(v).padStart(2,'0');}
tick();setInterval(tick,1000);
for(const group of ['bank','zelle'])document.querySelectorAll(`[data-${group}]`).forEach(el=>{el.textContent=config[group]?.[el.dataset[group]]||'To be provided';});
const form=document.getElementById('rsvp-form'),guest=document.getElementById('guest-fields'),status=document.getElementById('form-status');
function syncGuest(){const declined=form.elements.attendance.value==='Regretfully declines';guest.hidden=declined;guest.querySelectorAll('input,select,textarea').forEach(el=>el.disabled=declined);}
form.addEventListener('change',syncGuest);syncGuest();
// Keep the same request ID for retries of the same payload in this page session.
let previousPayload='', requestId='';
function makeRequestId(){return globalThis.crypto?.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!config.appsScriptUrl){status.textContent='RSVP is not connected yet. Your response has not been sent.';return;}
 const button=form.querySelector('button[type="submit"]');button.disabled=true;status.textContent='Sending…';
 const body=new URLSearchParams(new FormData(form));
 const payload=body.toString();
 if(payload!==previousPayload||!requestId){requestId=makeRequestId();previousPayload=payload;}
 body.set('requestId',requestId);
 try{
  const response=await fetch(config.appsScriptUrl,{method:'POST',body,credentials:'omit',signal:AbortSignal.timeout(25000)});
  const result=await response.json();
  if(!response.ok||!result.ok)throw new Error('RSVP not confirmed');
  status.textContent='Thank you! Your RSVP has been received.';form.reset();syncGuest();previousPayload='';requestId='';
 }catch{status.textContent='Your response could not be confirmed. You may retry without changing your answers, or contact Nicole & David.';}
 finally{button.disabled=false;}
});
// Subtle entrance animation; never hide content if JavaScript or motion is disabled.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('art-arrived');observer.unobserve(e.target);}}},{threshold:.15});
 document.querySelectorAll('.chapter .art:not(.corner):not(.photo-frame), .chapter-divider img').forEach(el=>observer.observe(el));
}
