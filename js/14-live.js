'use strict';
// 14-live.js: Live weather for 16 cities around the world.

/* ========== 4h. LIVE WORLD: sun, wind and temperature in 16 cities right now (REST API), drawn on a dotted map ========== */
// MODEL
const PLACES16 = [['London',51.51,-.13],['Reykjavik',64.15,-21.94],['New York',40.71,-74.01],['Mexico City',19.43,-99.13],['São Paulo',-23.55,-46.63],['Punta Arenas',-53.16,-70.91],['Lagos',6.45,3.39],['Cairo',30.04,31.24],['Nairobi',-1.29,36.82],['Cape Town',-33.92,18.42],['Dubai',25.2,55.27],['Delhi',28.61,77.21],['Beijing',39.9,116.4],['Tokyo',35.68,139.69],['Jakarta',-6.2,106.85],['Sydney',-33.87,151.21]];
// A real reading, kept for when the live feed can't be reached: temperature, wind, sunlight, is it day?
const SAVED = {saved:true, time:'2026-12-08T14:45Z', now:[[9.3,2.8,64,1],[5.2,7.4,19,1],[6,3.06,329,1],[10.8,.35,329,1],[26.8,.25,993,1],[14.5,2.06,583,1],[31.7,2.41,485,1],[16.3,2.62,24,1],[21.2,4.81,107,1],[24.1,8.9,614,1],[26.4,2.79,0,0],[16.9,1.43,0,0],[-5.2,.82,0,0],[12,.71,0,0],[26.8,1.11,0,0],[16.9,2.14,0,0]]};
let world = null, picked = 0, chosen = false;
async function fetchWorld(){
  const column = n => PLACES16.map(c => c[n]).join(), stopAt = AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined;
  const reply = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${column(1)}&longitude=${column(2)}&current=temperature_2m,wind_speed_10m,shortwave_radiation,is_day&wind_speed_unit=ms&timezone=GMT`, stopAt);
  return {time:reply[0].current.time+'Z', now:reply.map(r => [r.current.temperature_2m, r.current.wind_speed_10m, r.current.shortwave_radiation, r.current.is_day])};
}
// VIEW
const clock = t => new Date(t).toLocaleTimeString('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit'});
const degrees = t => (t < 0 ? '−' : '')+Math.abs(t).toFixed(0)+'°C', most = n => world.now.reduce((best,c,i) => c[n] > world.now[best][n] ? i : best, 0);
function showCity(){
  const [t,w,s,day] = world.now[picked]; [...$('spots').children].forEach((b,i) => b.setAttribute('aria-pressed', chosen && i === picked));
  $('cityNow').innerHTML = `<h3>${PLACES16[picked][0]}</h3><dl><div><dt>Temperature</dt><dd>${degrees(t)}</dd></div><div><dt>Wind</dt><dd>${w.toFixed(1)} m/s</dd></div><div><dt>Sunlight</dt><dd>${day ? Math.round(s)+' W/m²' : 'Night'}</dd></div></dl>`;
}
function showWorld(){
  if (!$('spots').children.length) $('spots').append(...PLACES16.map((c,i) => { const b = document.createElement('button'); b.onclick = b.onmouseenter = b.onfocus = () => { picked = i; chosen = true; showCity(); }; return b; }));
  [...$('spots').children].forEach((b,i) => { const [t,w,s,day] = world.now[i]; b.setAttribute('aria-label',`${PLACES16[i][0]}: ${degrees(t)}, wind ${w.toFixed(1)} metres a second, ${day?'daytime':'night'}`); });
  const is = world.saved ? 'was' : 'is', up = world.now.filter(c => c[3]).length, windy = most(1);
  $('liveSay').innerHTML = `<p class="lead">The sun ${is} up in ${up} of these 16 cities. ${PLACES16[windy][0]} ${is} the windiest, at ${world.now[windy][1].toFixed(1)} metres a second.</p>`;
  $('liveStatus').className = world.saved ? 'old' : ''; $('liveStatus').textContent = world.saved ? 'Saved reading from 8 December 2026, 14:45. Couldn’t reach the live feed here.' : `Live: ${clock(world.time)} UK time`;
  if (!chosen) picked = windy; showCity();
}
// CONTROLLER
async function loadWorld(){ $('liveStatus').textContent = 'Fetching live data…'; $('liveAgain').disabled = true; try { world = await fetchWorld(); } catch(e){ console.warn(e); world ??= SAVED; } showWorld(); $('liveAgain').disabled = false; }
$('liveAgain').onclick = loadWorld; loadWorld(); setInterval(loadWorld, 5*60*1000);      // new numbers every five minutes
const drawLive = (() => {
  const sec = $('live'), cv = $('liveArt'), c = cv.getContext('2d'), map = document.createElement('canvas'), TOP = 80, BOTTOM = -58; let land = null, asked = false, key = '', last = 0, phase = 0, turn = 0, nextCity = 0; const spin = PLACES16.map(() => 0);
  return time => {
    const box = sec.getBoundingClientRect(); if (!world || box.bottom < 0 || box.top > innerHeight) return;
    if (!asked) { asked = true; landMap().then(f => land = f); } if (!land) return;
    const W = cv.clientWidth, H = cv.clientHeight, q = Math.min(devicePixelRatio,2), dt = Math.min(.1,time-last); last = time; phase += calm ? 0 : dt; if (cv.width !== Math.round(W*q)) cv.width = Math.round(W*q); if (cv.height !== Math.round(H*q)) cv.height = Math.round(H*q);
    const hold = $('spots').getBoundingClientRect(), w = Math.min(hold.width,hold.height*360/(TOP-BOTTOM)), h = w*(TOP-BOTTOM)/360, x0 = hold.left-box.left+(hold.width-w)/2, y0 = hold.top-box.top+(hold.height-h)/2;
    const X = lon => (lon+180)/360*w, Y = lat => (TOP-lat)/(TOP-BOTTOM)*h;
    // Where is the sun overhead? Work it out from the date and time
    const when = new Date(world.time), days = (when-Date.UTC(when.getUTCFullYear(),0,0))/864e5, tilt = -23.44*Math.cos(2*Math.PI*(days+10)/365.25)*RAD, noon = (12-(when.getUTCHours()+when.getUTCMinutes()/60))*15;
    const height = (lat,lon) => Math.sin(lat*RAD)*Math.sin(tilt)+Math.cos(lat*RAD)*Math.cos(tilt)*Math.cos((lon-noon)*RAD);      // above 0 = daylight
    const k2 = [Math.round(w),q,world.time].join(); if (k2 !== key) { key = k2; map.width = Math.ceil(w*q); map.height = Math.ceil(h*q); const m = map.getContext('2d'); m.scale(q,q); const step = w > 700 ? 2 : 3, r = w/360*step*.33;
      for (let lat = TOP-1; lat > BOTTOM; lat -= step) for (let lon = -179+(Math.round((TOP-lat)/step)%2)*step/2; lon < 180; lon += step) { if (!land(lat,lon)) continue; const day = Math.max(0,Math.min(1,height(lat,lon)*4+.5)), n = 1-day; m.fillStyle = `rgb(${62*n+244*day|0},${60*n+190*day|0},${58*n+128*day|0})`; m.globalAlpha = .55+.4*day; m.beginPath(); m.arc(X(lon),Y(lat),r,0,7); m.fill(); } }
    c.setTransform(q,0,0,q,0,0); c.clearRect(0,0,W,H);
    const part = calm ? 1 : Math.max(0,Math.min(1,(innerHeight-box.top)/innerHeight*1.25-.2));                       // the map opens like a curtain
    c.save(); c.beginPath(); c.rect(x0,y0-60,w*part+1,h+120); c.clip(); c.drawImage(map,x0,y0,w,h);
    if (part < 1) { c.fillStyle = '#e8691b'; c.fillRect(x0+w*part-2,y0,2,h); }
    if (!chosen && !calm && time > nextCity) { nextCity = time+3; turn = (turn+1)%16; picked = turn; showCity(); }     // visit each city until someone chooses
    const size = Math.max(9,w*.017);
    PLACES16.forEach(([,lat,lon],i) => { const [,wind,sun,day] = world.now[i], x = x0+X(lon), y = y0+Y(lat), on = i === picked; spin[i] += calm ? 0 : dt*(.15+wind*.55);
      if (sun > 5) { const R = size*(1.1+sun/420), g = c.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,'#ff9a52cc'); g.addColorStop(1,'#e8691b00'); c.fillStyle = g; c.beginPath(); c.arc(x,y,R,0,7); c.fill(); }
      if (on) { const ring = size*1.9+(Math.sin(phase*3)+1)*2; c.strokeStyle = '#e8691b'; c.lineWidth = 2; c.beginPath(); c.arc(x,y-size*.6,ring,0,7); c.stroke(); }
      c.lineCap = 'round'; for (const [col,lw] of [['#0c0d0e',5],[on?'#ff9a52':'#f4efe6',2]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-size*1.3); for (let k=0;k<3;k++){ const a = spin[i]+k*2.094; c.moveTo(x,y-size*1.3); c.lineTo(x+Math.sin(a)*size,y-size*1.3-Math.cos(a)*size); } c.stroke(); }
      if (on) { c.font = '600 14px "Chakra Petch",sans-serif'; const label = PLACES16[i][0], tw = c.measureText(label).width, left = x+size*2.6+tw > x0+w, lx = left ? x-size*2.4-tw-12 : x+size*2.4; c.fillStyle = '#0c0d0ee6'; c.fillRect(lx,y-size-13,tw+12,24); c.fillStyle = '#f4efe6'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(label,lx+6,y-size); } });
    c.restore();
    [...$('spots').children].forEach((b,i) => { const [,lat,lon] = PLACES16[i]; b.style.transform = `translate(${x0-hold.left+box.left+X(lon)}px,${y0-hold.top+box.top+Y(lat)-size*.6}px) translate(-50%,-50%)`; });
  };
})();
