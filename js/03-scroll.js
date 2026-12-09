'use strict';
// 03-scroll.js: Turns scrolling into camera moves and animation (CONTROLLER).

/* ========== 3. CONTROLLER: scrolling drives everything ========== */
// THE CAMERA PATH. Each chapter: x/y = where Earth sits, z = camera distance, fov = lens angle, spin/pitch = orbit in radians
const pose = (x,y,z,spin,pitch,fov=35) => ({x,y,z,spin,pitch,fov});
// narrower desktop windows: Earth smaller and further right, clear of the text
const inside = spin => calm ? pose(0,0,3.4,spin,.2) : pose(0,0,.08,spin,.1,84);       // camera in the middle of the Earth
// Order: start, record, place, lake, melt, tunnel, evidence, forest, goal, action, future, act
const WIDE  = [null, pose(.62,0,5.4,3.9,.1), pose(.72,0,4.9,6.6,0), inside(8), inside(8.3), inside(8.6), inside(8.8), pose(.95,.1,4.4,9.2,.2), inside(12), inside(13), pose(0,0,4.6,15,.2), pose(.6,0,5,16.6,-.4), pose(.75,-.2,3.6,18.2,.75)];
const PHONE = [null, pose(0,1.15,9,3.9,.1), pose(0,1,7.2,6.6,0), inside(8), inside(8.3), inside(8.6), inside(8.8), pose(0,.9,8,9.2,.2), inside(12), inside(13), pose(0,0,8,15,.2), pose(0,1.1,8.4,16.6,-.4), pose(0,1.3,7,18.2,.75)];
const MID = WIDE.map((v,i) => i === 1 ? pose(.95,0,7,3.9,.1) : i === 2 ? pose(.9,0,6.3,6.6,0) : v);
// The dive: [how far through the scroll, pose]. z below 1 means the camera is inside the Earth.
const DIVE = [[0,pose(0,-.1,4.3,0,0)], [.12,pose(0,-.05,3.9,0,0)], [.45,pose(0,0,.15,.5,0,78)], [.72,pose(0,0,.05,2.9,.15,84)], [1,pose(0,0,2.6,3.3,.1,48)]];
const blend = (a,b,k) => { k = Math.max(0,Math.min(1,k)); k = k*k*(3-2*k); const o = {}; for (const key in a) o[key] = a[key]+(b[key]-a[key])*k; return o; };
const phone = () => innerWidth <= 800;
function divePose(d){
  let i = 0; while (i < DIVE.length-2 && d > DIVE[i+1][0]) i++;
  const fix = ([at,v],n) => phone() && n < 2 ? {...v, y:0, z:n ? 7 : 8} : v;      // start further back on a narrow screen
  return blend(fix(DIVE[i],i), fix(DIVE[i+1],i+1), (d-DIVE[i][0])/(DIVE[i+1][0]-DIVE[i][0]));
}
const recordTop = () => $('record').offsetTop, recordLength = () => $('record').offsetHeight - innerHeight;
// Three lines of big type that take turns while a chapter scrolls; n = chapter number, w = 0 to 1 through it
function playScenes(id, n, w, p){
  const lim = v => Math.max(0,Math.min(1,v)), all = document.querySelectorAll(`#${id} .scene`), total = all.length; let most = 0;
  all.forEach((el,i) => { const x = (w-i/total)*total, o = p < n-.1 ? 0 : lim(Math.min(i ? x*9 : (p-n+.1)*10, i === total-1 ? (n+.25-p)*6 : (1-x)*9));
    most = Math.max(most,o); el.style.opacity = o; el.style.visibility = o > 0 ? 'visible' : 'hidden'; const list = el.querySelectorAll('.w');
    list.forEach((q,k) => { const v = lim((i ? x*2.2 : Math.max(x*2.2,(p-n+.1)*3))*list.length-k+.6); q.style.opacity = .1+v*.9; q.style.transform = `translateY(${(1-v)*.28}em)`; }); });
  $(id).style.setProperty('--cap',most);
}
let lastYear = -1, chapter = null, lastY = 0, lean = 0, settle;
// INTERACTIVE TYPE: split text into words (.w) and letters (.c). Screen readers get the plain sentence.
function splitType(){
  document.querySelectorAll('.type, .words').forEach(el => { if (el.id === 'tunnelYear') return; let n = 0; const text = el.textContent;
    el.innerHTML = `<span class="sr">${text}</span><span aria-hidden="true">` + text.split(' ').map(w => `<span class="w">${[...w].map(c => `<span class="c" style="--i:${n++}">${c}</span>`).join('')}</span>`).join(' ') + '</span>'; el.classList.add('type'); });
}
// Letters lean away from the pointer and glow orange
function reactiveType(){
  let px = -999, py = -999, waiting = false; const R = 150, active = new Set();
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; document.querySelectorAll('.cell:hover').forEach(el => { const b = el.getBoundingClientRect(); el.style.setProperty('--x',px-b.left+'px'); el.style.setProperty('--y',py-b.top+'px'); });
    if (!waiting && !calm) { waiting = true; requestAnimationFrame(run); } }, {passive:true});
  function run(){ waiting = false;
    document.querySelectorAll('.type').forEach(el => { const b = el.getBoundingClientRect(), close = px > b.left-R && px < b.right+R && py > b.top-R && py < b.bottom+R && getComputedStyle(el).visibility !== 'hidden';
      if (!close && !active.has(el)) return; close ? active.add(el) : active.delete(el);
      el.querySelectorAll('.c').forEach(c => { const q = c.getBoundingClientRect(), dx = q.left+q.width/2-px, dy = q.top+q.height/2-py, d = Math.hypot(dx,dy)||1, k = close ? Math.max(0,1-d/R)**2 : 0; c.style.transform = k > .02 ? `translateY(${-k*7}px)` : ''; c.style.color = k > .12 ? 'var(--hot)' : ''; }); });
  }
}
reactiveType();
let travel = [];                                            // how many pixels of scroll each move between chapters takes
const measure = () => travel = IDS.map(id => innerHeight + parseFloat(getComputedStyle($(id)).marginTop)); measure();
const within = id => { const e = $(id), room = e.offsetHeight-innerHeight; return Math.max(0,Math.min(1,(scrollY-e.offsetTop)/room)); };   // 0 = top of a chapter, 1 = its end
splitType();

function onScroll(){
  if (!state.ready) return;                                // wait until every file has loaded
  const mid = scrollY + innerHeight/2;
  // position p: 1 = chapter 1 fully in view, 1.5 = half way between chapters 1 and 2
  let p = 0;
  IDS.forEach((id,i) => { if (i) p += Math.max(0, Math.min(1, (scrollY - $(id).offsetTop)/travel[i] + 1)); });
  const diveLength = $('start').offsetHeight - innerHeight, d = diveLength > 0 ? Math.min(1,scrollY/diveLength) : 0;
  const along = Math.max(0,Math.min(1,(scrollY-recordTop())/recordLength()));
  const views = phone() ? PHONE : innerWidth/innerHeight < 1.5 ? MID : WIDE, i = Math.min(IDS.length-2,Math.floor(p));
  const from = i ? {...views[i]} : divePose(d), to = {...views[i+1]};
  if (i === 1) from.spin += along*1.6;
                                                // orbit while the years go by
  const k = p-i, bothOutside = i >= 1 && from.z > 1 && to.z > 1;
  if (bothOutside && !calm) { const core = inside((from.spin+to.spin)/2); state.view = k < .5 ? blend(from,core,k*2) : blend(core,to,k*2-1); }   // dive in one side, out the other
  else state.view = blend(from, to, i === 2 ? k/.6 : i === 3 ? (k-.4)/.6 : k);   // be inside the Earth before the lake appears
  // the Earth is only shown up to the lake; after that the honeycomb does the diving
  state.earth = p < 3 ? 1 : 0; const eShow = state.earth ? '' : 'none'; $('earth').style.display = $('hud').style.display = eShow;
  $('hex').style.transform = state.earth || calm ? '' : `scale(${1+Math.sin(Math.PI*k)**2*2.2})`;
  // lake: fade in, open the ice, light up one word at a time
  state.lake = Math.max(0,Math.min(1,(p-2.54)*5,(3.58-p)*7)); state.lakeLand = calm ? 0 : Math.max(0,Math.min(1,(3-p)*2)); state.lakePlunge = calm ? 0 : Math.max(0,Math.min(1,(p-3)*2));
  state.lakeScroll = within('lake-chapter');
  state.data = Math.max(0,Math.min(1,(p-5.55)*4,(6.75-p)*4)); state.dataScroll = within('data-chapter');
  // problem and solution: the city, split in two
  const sb = $('solve').getBoundingClientRect(), solveOn = Math.max(0,Math.min(1,(innerHeight*.75-sb.top)/(innerHeight*.45),sb.bottom/(innerHeight*.5)));
  // tunnel: keep flying deeper, before, during and after the chapter
  state.tunnel = Math.max(0,Math.min(1,(p-4.42)*8,(5.75-p)*4)); state.tunnelZ = within('tunnel-chapter')*TUNNEL + (p-5)*22; const tn = Math.max(0,Math.min(1,(p-4.85)*8,(5.15-p)*8)); $('tnote').style.opacity = tn; $('tnote').style.visibility = tn ? 'visible' : 'hidden'; $('tunnel-chapter').style.setProperty('--cap',tn);
  // forest: three scenes of words
  const clamp = v => Math.max(0,Math.min(1,v)), w = within('forest-chapter');
  state.forest = clamp(Math.min((p-7.54)*5,(9.85-p)*4)); state.forestScroll = w; state.forestLand = calm ? 0 : clamp((8-p)*2); state.forestDive = 0; if (p > 8) state.forestScroll = 1;
  const m = within('melt-chapter'); state.melt = clamp(Math.min((p-3.46)*6,(4.6-p)*7)); state.meltScroll = m; state.meltLand = calm ? 0 : clamp((4-p)*2); state.meltDive = calm ? 0 : clamp((p-4)*2);
  if (p > 10.3) { state.skyline = clamp(Math.min((p-10.4)*3,(11.8-p)*4)); state.heat = state.future === null ? .28 : {2.8:1,2.6:.82,2.1:.48,1.5:.05}[FUTURES[state.future][1]]; state.skyLand = calm ? 0 : clamp((11-p)*1.2); } else { state.skyline = 0; } if (p > 10.3) { state.forest = 0; }
  state.skyline = Math.max(state.skyline,solveOn); state.solving = sb.top < innerHeight*.75 && sb.bottom > innerHeight*.45; if (state.solving) state.skyLand = 0;
  playScenes('lake-chapter', 3, state.lakeScroll, p); playScenes('melt-chapter', 4, m, p); playScenes('data-chapter', 6, state.dataScroll, p); playScenes('forest-chapter', 8, w, p);
  // Goal 13: the number is a window. Scrolling zooms through it into the forest.
  const g13 = Math.max(0,Math.min(1,(scrollY-$('goal').offsetTop)/(innerHeight*1.5))), zoom13 = calm ? 1 : Math.pow(60,Math.max(0,g13-.18)/.82); $('thirteen').style.transform = `scale(${zoom13})`; document.querySelector('.saying').style.opacity = Math.max(0,Math.min(1,(p-8.75)*5,(.5-g13)*5)); document.querySelector('.win').style.opacity = g13 > .97 ? 0 : 1;
  const show = (a,b) => Math.max(0,Math.min(1,(d-a)*16,(b-d)*16));
  const hello = calm ? (p<.5?1:0) : Math.max(0,1-d*6); $('hello').style.opacity = hello; $('hello').style.visibility = hello ? 'visible' : 'hidden'; if (!calm) $('hello').style.translate = `${-d*260}px 0`;
  $('title').style.opacity = calm ? 0 : show(.42,.58); $('title').style.transform = `scale(${calm?1:.8+Math.max(0,d-.42)*1.6})`;
  $('cue').style.opacity = Math.max(0,1-d*12); 
  $('core').style.opacity = show(.61,.8);
  state.hex = Math.max(0,Math.min(1,p*1.6));   // honeycomb fades in after the dive
  state.dial = Math.max(0,1-Math.abs(p-1)*1.6); state.cities = Math.max(0,1-Math.abs(p-2)*1.6);
  // scroll position inside the Record chapter = year
  state.yearIndex = Math.round(along*145);
  if (state.yearIndex !== lastYear){ lastYear = state.yearIndex; const y = START+lastYear, t = TEMPS[lastYear];
    $('label').textContent = y; $('temp').textContent = sign(t); $('year').value = y; $('year').setAttribute('aria-valuetext',`${y}, ${sign(t)}C`);
    document.documentElement.style.setProperty('--heat',colour(t)); if (p>.5 && p<1.5) playNote(t); }
  document.querySelector('header').style.setProperty('--done', scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  document.body.classList.toggle('atstart', p < .5);
  const within2 = id => scrollY+innerHeight/2 > $(id).offsetTop && scrollY+innerHeight/2 < $(id).offsetTop+$(id).offsetHeight, extra = ['live','solve','sources'].find(within2), now = Math.round(p), inFuture = !extra && now >= 11 && state.future !== null;
  state.target = inFuture ? FUTURES[state.future][1] : TEMPS[state.yearIndex];
  const link = document.querySelector(`nav a[href="#${extra || IDS[now]}"]`);
  $('top').textContent = now === 1 && !extra ? `${START+state.yearIndex}: ${sign(state.target)}` : inFuture ? `2100: +${state.target}°` : link.textContent;
  if (link !== chapter){ chapter = link; playScene(link.hash.slice(1)); document.querySelectorAll('nav a').forEach(a => a === link ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current')); if (innerWidth <= 800) link.parentElement.scrollTo({left:link.offsetLeft-120}); }
}
addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', () => { measure(); onScroll(); });
const counted = new Set(), seen = new IntersectionObserver(list => list.forEach(e => { const el = e.target; clearTimeout(el.timer);
  if (e.isIntersecting) { el.classList.add('in'); el.timer = setTimeout(() => el.classList.add('done'),1500); el.querySelectorAll('[data-count]').forEach(n => { if (!counted.has(n)) { counted.add(n); countUp(n); } }); }
  else if (e.boundingClientRect.top > 0) el.classList.remove('in','done'); }), {threshold:.18});      // reset when it leaves downwards, so it plays again
document.querySelectorAll('.story,.targets li').forEach(el => seen.observe(el));
// Photos drift slowly inside their frames as you scroll
const shots = [...document.querySelectorAll('.shot img')];
function drift(){ if (!calm) shots.forEach(im => { const b = im.parentElement.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) im.style.transform = `translateY(${((b.top+b.height/2)/innerHeight-.5)*-9}%) scale(1.2)`; }); }
addEventListener('scroll', drift, {passive:true}); drift();
document.querySelectorAll('.rise,.fade').forEach(el => seen.observe(el));
// Numbers count up the first time you see them
function countUp(el){
  const text = el.textContent, m = text.match(/^(\D*)([\d.]+)(.*)$/); if (!m || calm) return;
  const end = +m[2], places = (m[2].split('.')[1]||'').length, t0 = performance.now();
  (function step(){ const k = Math.min(1,(performance.now()-t0)/1400), v = end*(1-(1-k)**4); el.textContent = k < 1 ? m[1]+v.toFixed(places)+m[3] : text; if (k < 1) requestAnimationFrame(step); })();
}
document.querySelectorAll('a[href^="#"]').forEach(a => a.onclick = e => { e.preventDefault(); stop(); const el = $(a.hash.slice(1)); scrollTo({top:el.offsetTop, behavior:calm?'auto':'smooth'}); });

const goToYear = y => scrollTo({top: recordTop() + (y-START)/145*recordLength(), behavior:'instant'});
$('year').oninput = e => { stop(); goToYear(+e.target.value); };
function stop(){ state.playing = false; $('play').textContent = 'Play 146 years'; }
$('play').onclick = () => {
  if (state.playing) return stop();
  state.playing = true; $('play').textContent = 'Pause';
  let y = START + state.yearIndex; if (y >= 2025) y = START;
  const t0 = performance.now(), from = y;
  (function step(){ if (!state.playing) return; y = Math.min(2025, from + (performance.now()-t0)/90); goToYear(y); if (y >= 2025) stop(); else requestAnimationFrame(step); })();
};
addEventListener('wheel', stop, {passive:true}); addEventListener('touchmove', stop, {passive:true});
