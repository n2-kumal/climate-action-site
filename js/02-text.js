'use strict';
// 02-text.js: Small helpers that change text, colour and buttons (VIEW).

/* ========== 2. VIEW: text and colour ========== */
const $ = id => document.getElementById(id);
const sign = t => (t < 0 ? '−' : '+') + Math.abs(t).toFixed(2) + '°';
const RAMP = [[-.3,[125,128,130]],[.2,[180,180,178]],[.8,[214,140,90]],[1.4,[224,102,26]],[2.8,[240,90,20]]];
function colour(t){
  t = Math.max(-.3, Math.min(2.8, t));
  const i = Math.max(1, RAMP.findIndex(r => r[0] >= t)), [a,A] = RAMP[i-1], [b,B] = RAMP[i], k = (t-a)/(b-a);
  return `rgb(${A.map((v,n)=>Math.round(v+(B[n]-v)*k))})`;
}
function buttons(id, items, onClick){
  items.forEach((text,i)=>{ const b = document.createElement('button'); b.textContent = text; b.setAttribute('aria-pressed','false'); b.onclick = () => onClick(i); $(id).append(b); });
}
const press = (id,i) => [...$(id).children].forEach((b,n)=>b.setAttribute('aria-pressed', n===i));
