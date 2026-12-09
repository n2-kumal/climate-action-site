'use strict';
// 05-choices.js: City weather, 2100 choices, problem and solution, and the saved pledge.

// Live data (REST API): weather now, plus the same two weeks in two past decades
async function getJSON(url, signal){
  const r = await fetch(url, {signal});
  if (!r.ok) throw new Error(r.status === 429 ? 'The weather service is busy. Wait a minute and try again.' : `The weather service returned error ${r.status}.`);
  return r.json();
}
async function decadeAverage(lat, lon, from, signal){
  const iso = d => d.toISOString().slice(0,10), now = new Date(), all = [];
  for (let i=0; i<10; i+=5){                      // 5 requests at a time, to be polite to the free API
    const batch = [0,1,2,3,4].map(n => {
      const at = k => new Date(Date.UTC(from+i+n, now.getMonth(), now.getDate()+k));
      return getJSON(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${iso(at(-7))}&end_date=${iso(at(7))}&daily=temperature_2m_mean&timezone=auto`, signal);
    });
    (await Promise.all(batch)).forEach(d => all.push(...d.daily.temperature_2m_mean.filter(v => v !== null)));
  }
  return all.reduce((a,b)=>a+b,0)/all.length;
}

let request, turnTo = () => {}; const cache = {};
async function visit(i){
  const [name,lat,lon] = CITIES[i]; state.city = i; press('cities',i); turnTo(lat,lon);
  request?.abort(); request = new AbortController(); const {signal} = request;
  $('placeText').textContent = `Fetching ${name}…`;
  try {
    cache[i] ??= await Promise.all([
      getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m`, signal),
      decadeAverage(lat,lon,1950,signal), decadeAverage(lat,lon,2015,signal)]);
    if (signal.aborted) return;
    const [now,past,recent] = cache[i], diff = recent - past;
    $('placeText').innerHTML = `<p class="big" style="color:${colour(diff)}">${sign(diff)}</p><p>This time of year in ${name} was ${diff<0?'cooler':'warmer'} by this much in 2015–2024 (${recent.toFixed(1)}°C) than in the 1950s (${past.toFixed(1)}°C).</p><p>It’s ${Number(now.current.temperature_2m)}°C there now. One day is weather. Decades are climate.</p><small>Live data: <a target="_blank" rel="noopener" href="https://open-meteo.com/">Open-Meteo</a></small>`;
  } catch(e){
    if (signal.aborted) return;
    $('placeText').textContent = e instanceof TypeError ? 'Couldn’t reach the weather service. Check your connection and try again.' : e.message;
  }
}
buttons('cities', CITIES.map(c=>c[0]), visit);
buttons('futures', FUTURES.map(f=>f[0]), i => { state.future = i; press('futures',i); const [,t,text] = FUTURES[i];
  $('futureText').innerHTML = `<p class="big" style="color:${colour(t)}">+${t}°</p><p>${text}</p><small>Measured from pre-industrial times. Estimates, not certainties. <a target="_blank" rel="noopener" href="https://unep.org/en/publications/report/emissions-gap-report-2026">UNEP (2026)</a>, via <a target="_blank" rel="noopener" href="https://carbonbrief.org/unep-opportunity-has-been-lost-to-meet-1-5c-warming-limit-without-overshoot">Carbon Brief</a></small>`; onScroll(); });

// OPENING WORDS: typed one letter at a time
(() => {
  const out = document.querySelector('#typed b'), lines = ['Cut emissions.','Protect forests.','Use clean power.','Prepare for disasters.','Act together.']; if (calm) { out.textContent = lines[4]; return; }
  let n = 0, at = 0, back = false; (function type(){ const line = lines[n]; at += back ? -1 : 1; out.textContent = line.slice(0,at); let wait = back ? 28 : 65; if (at === line.length) { back = true; wait = 1700; } if (back && at === 0) { back = false; n = (n+1)%lines.length; wait = 350; } setTimeout(type, scrollY > innerHeight*2 ? 1000 : wait); })();
})();

// PROBLEM AND SOLUTION: choose a topic, then drag the line across the city
const link = (url,text) => `<small><a target="_blank" rel="noopener" href="${url}">${text}</a></small>`;
const UNGOAL = 'https://sdgs.un.org/goals/goal13';
const FIXES = [
 ['Electricity', () => 'Fossil fuels still make about 57% of the world’s electricity.' + link('https://ember-energy.org/countries-and-regions/world/','Ember (2026)'),
   () => 'Keep building. Solar and wind met 99% of the world’s growth in electricity demand in 2025. Renewables now make more than coal.' + link('https://ember-energy.org/latest-insights/global-electricity-review-2026/2025-in-review/','Ember (2026)')],
 ['Transport', () => 'Transport makes about 15% of the world’s greenhouse gases. Without action, that pollution could grow by up to 65% by 2050.' + link('https://www.un.org/sites/un2.un.org/files/fastfacts_transport-april-23.pdf','United Nations (2023)'),
   () => 'Share the journey. Trams, trains, buses and bikes move more people with less carbon. Action could cut transport emissions by 68%.' + link('https://www.un.org/sites/un2.un.org/files/fastfacts_transport-april-23.pdf','United Nations (2023)')],
 ['Forests', () => 'Fire now burns more than twice as much tree cover each year as it did 20 years ago.' + link('https://www.wri.org/insights/global-trends-forest-fires','MacCarthy et al. (2026)'),
   () => 'Enforce the law. Brazil cut rainforest loss not caused by fire by 41% in one year, with stronger rules and penalties.' + link('https://www.wri.org/news/release-tropical-rainforest-loss-drops-36-2025-fires-threaten-global-progress','World Resources Institute (2026)')],
 ['Disasters', () => 'Disasters now affect about twice as many people per 100,000 as in the decade before 2015.' + link(UNGOAL,'United Nations (2026)'),
   () => 'Plan ahead. 141 countries now have disaster plans, up from 56 in 2015. Deaths and missing people are down 65%.' + link(UNGOAL,'United Nations (2026)')]];
function showFix(i){ press('fixTabs',i); for (const [id,n] of [['problem',1],['solution',2]]) { const el = $(id); el.innerHTML = FIXES[i][n](); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); } }
buttons('fixTabs', FIXES.map(f => f[0]), showFix);
function setWipe(percent){ percent = Math.max(4,Math.min(96,percent)); state.wipe = percent/100; $('wipe').value = percent; $('solve').style.setProperty('--x',percent+'%'); $('solve').style.setProperty('--bad',Math.max(.8,Math.min(1,percent/50))); $('solve').style.setProperty('--good',Math.max(.8,Math.min(1,(100-percent)/50))); }
(() => {
  const sec = $('solve'); let held = false, hinted = false; const move = e => { const b = sec.getBoundingClientRect(); setWipe((e.clientX-b.left)/b.width*100); };
  sec.addEventListener('pointerdown', e => { if (e.target.closest('button,a,input,.side')) return; held = hinted = true; move(e); }); addEventListener('pointermove', e => held && move(e)); addEventListener('pointerup', () => held = false); addEventListener('pointercancel', () => held = false);
  $('wipe').oninput = e => { hinted = true; setWipe(+e.target.value); };
  new IntersectionObserver(([e]) => { if (!e.isIntersecting || hinted || calm) return; hinted = true; const t0 = performance.now(); let go = true; addEventListener('pointerdown',() => go = false,{once:true}); (function sweep(){ const k = (performance.now()-t0)/3200; if (k < 1 && go) { setWipe(50+Math.sin(k*Math.PI*2)*28); requestAnimationFrame(sweep); } else if (go) setWipe(50); })(); },{threshold:.6}).observe(sec);      // a short sweep shows that the line moves
})();

// Saved pledge (LocalStorage)
function setPledge(i, greeting){ press('pledges',i); $('act').classList.add('saved'); $('pledgeText').textContent = greeting + PLEDGES[i] + '.'; }
buttons('pledges', PLEDGES, i => { chime(); try{ localStorage.setItem('pledge', i); }catch{} setPledge(i,'Saved: '); });
try{ const p = localStorage.getItem('pledge'); if (PLEDGES[p]) setPledge(+p,'Welcome back. You pledged: '); }catch{}
