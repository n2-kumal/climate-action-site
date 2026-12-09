'use strict';
// 12-tunnel.js: The time tunnel.

/* ========== 4d. THE TIME TUNNEL: 3D points turned into 2D by dividing by distance ========== */
const GATES = [
 [1882,'The world’s first coal-fired power station opens in London.'],
 [1950,'Coal smoke is still everyday life.'],
 [1991,'Denmark builds the world’s first offshore wind farm.'],
 [2015,'Countries adopt the Paris Agreement.'],
 [2025,'Renewables overtake coal in the world’s electricity.'],
 [2030,'The deadline for Goal 13.'],
 [2050,'When CO₂ needs to reach net zero to get back to 1.5°C.']];
GATES[1][1] = `The world is only ${TEMPS[70].toFixed(1)}°C warmer than in 1880–1920. The big rise is still to come.`;
const GAP = 16, TUNNEL = 10+GAP*(GATES.length-1), wide = 4.4, floor = -1.7, roof = 3.5;
// What stands beside the track: factories at first, wind turbines later
const THINGS = Array.from({length:30},(_,n) => { const z = 3+n*3.7, g = (z-10)/GAP; return {z, side:n%2?1:-1, wind: g > 3.4 || (g > 1.8 && n%4 < 2), n}; });
const drawTunnel = (() => {
  const cv = $('tunnel'), c = cv.getContext('2d'); let cam = -20, mx = 0, my = 0, lastGate = -1;
  return time => {
    cv.style.opacity = state.tunnel; cv.style.visibility = state.tunnel > .005 ? 'visible' : 'hidden'; if (state.tunnel < .005) { cam = state.tunnelZ; return; }
    const W = cv.clientWidth, H = cv.clientHeight, q = Math.min(devicePixelRatio,1.5); if (cv.width !== Math.round(W*q)) { cv.width = Math.round(W*q); } if (cv.height !== Math.round(H*q)) cv.height = Math.round(H*q);
    c.setTransform(q,0,0,q,0,0); cam += (state.tunnelZ-cam)*(calm?1:.12);
    if (!calm) { mx += ((mouse.x<0?0:mouse.x/W-.5)-mx)*.05; my += ((mouse.y<0?0:mouse.y/H-.5)-my)*.05; }
    const f = Math.min(H*.95,W*1.1), bend = z => calm ? 0 : Math.sin(z*.07)*1.3, rise = z => calm ? 0 : Math.sin(z*.05)*.35, bx = bend(cam), by = rise(cam);
    const P = (x,y,z) => { const d = Math.max(.12,z-cam), k = f/d; return [W/2+(x-mx*1.1+bend(z)-bx)*k, H*.52-(y-my*-.5+rise(z)-by-.35)*k]; };
    const fade = z => { const d = z-cam; return Math.max(0,Math.min(1,(d-.25)*1.6))*Math.max(0,1-d/58)**1.4; };
    const poly = pts => { c.beginPath(); pts.forEach(([x,y,z],i) => { const [a,b] = P(x,y,z); i ? c.lineTo(a,b) : c.moveTo(a,b); }); };
    const g = Math.max(0,Math.min(GATES.length-1,(cam-6)/GAP)), clean = Math.max(0,Math.min(1,(g-2)/3));   // 0 = coal age, 1 = wind age
    // dark background with light at the end
    c.globalAlpha = 1; c.fillStyle = '#0b0c0d'; c.fillRect(0,0,W,H); const [ex,ey] = P(0,.6,cam+46), glow = c.createRadialGradient(ex,ey,0,ex,ey,H*.75);
    glow.addColorStop(0,`rgba(${Math.round(224+clean*18)},${Math.round(102+clean*110)},${Math.round(26+clean*160)},.6)`); glow.addColorStop(.12,'rgba(204,85,0,.28)'); glow.addColorStop(1,'rgba(204,85,0,0)'); c.fillStyle = glow; c.fillRect(0,0,W,H);
    // grid lines
    const rim = []; for (let x=-wide;x<=wide+.01;x+=wide/4) rim.push([x,floor],[x,roof]); for (let y=floor+1.3;y<roof-.1;y+=1.3) rim.push([-wide,y],[wide,y]);
    for (let z=Math.floor((cam+58)/2)*2; z>cam-2; z-=2){ const a = fade(Math.max(z,cam+.6)); if (a<=0) continue; const z0 = Math.max(z,cam+.15), z1 = z+2; c.globalAlpha = a*.85; c.strokeStyle = '#a7a39c'; c.lineWidth = 1;
      c.beginPath(); for (const [x,y] of rim){ const A=P(x,y,z0),B=P(x,y,z1); c.moveTo(...A); c.lineTo(...B); } c.stroke();
      if (z>cam+.3){ const pulse = Math.max(0,1-Math.abs(((z-time*9)%40+40)%40-2)/4); c.globalAlpha = a*(.6+pulse*.4); c.strokeStyle = pulse>.05?'#e0661a':'#8c8a86'; c.lineWidth = 1+pulse*1.5; poly([[-wide,floor,z],[wide,floor,z],[wide,roof,z],[-wide,roof,z]]); c.closePath(); c.stroke(); } }
    const face = (pts,fill,line,a,w=1.3) => { poly(pts); c.closePath(); c.globalAlpha = Math.min(1,a*1.6); c.fillStyle = fill; c.fill(); c.globalAlpha = a; c.strokeStyle = line; c.lineWidth = w; c.stroke(); };
    const box = (x0,x1,y0,y1,z0,z1,a,tone) => { const inner = Math.abs(x0)<Math.abs(x1)?x0:x1; face([[inner,y0,z0],[inner,y0,z1],[inner,y1,z1],[inner,y1,z0]],tone[0],'#d8702c',a); face([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],tone[1],'#d8702c',a); };
    function factory({z,side,n}){ const a = fade(z), X = v => side*v, D = 2.3;
      for (const [cx,cz,top] of [[3.75,z+1.6,1.15],[3.2,z+.9,1.5+.3*random(n,4)]]) { box(X(cx-.17),X(cx+.17),floor,top,cz,cz+.34,fade(cz),['#26211d','#191817']); face([[X(cx-.17),top-.28,cz],[X(cx+.17),top-.28,cz],[X(cx+.17),top-.14,cz],[X(cx-.17),top-.14,cz]],'#c2500f','#e0661a',fade(cz));
        for (let i=0;i<9;i++){ const age = ((time*.28+i/9+random(n,i))%1), sx = X(cx-age*.9+Math.sin(i*3+time)*.1), sy = top+.1+age*2, [px,py] = P(sx,sy,cz), r = f/Math.max(.4,cz-cam)*(.13+age*.5); const s = c.createRadialGradient(px,py,0,px,py,r); s.addColorStop(0,`rgba(${150+60*(1-age)|0},${118+10*age|0},${98+25*age|0},.42)`); s.addColorStop(1,'rgba(120,110,104,0)'); c.globalAlpha = fade(cz)*(1-age); c.fillStyle = s; c.fillRect(px-r,py-r,2*r,2*r); } }
      const y1 = -.35; face([[X(2.25),floor,z],[X(2.25),floor,z+D],[X(2.25),y1,z+D],[X(2.25),y1,z]],'#1f1b18','#d8702c',a);
      const saw = [[X(2.25),floor,z],[X(4.1),floor,z],[X(4.1),y1,z]]; for (let i=2;i>=0;i--){ const l = 2.25+i*.617; saw.push([X(l+.617),y1,z],[X(l),y1+.5,z],[X(l),y1,z]); } face(saw,'#171615','#e0762f',a);
      for (let i=0;i<4;i++) if (random(n,i+20)>.2){ const w = z+.3+i*.5; poly([[X(2.24),floor+.5,w],[X(2.24),floor+.5,w+.28],[X(2.24),floor+.95,w+.28],[X(2.24),floor+.95,w]]); c.closePath(); c.globalAlpha = fade(w); c.fillStyle = '#ff8a3a'; c.fill(); }
      for (let i=0;i<3;i++){ const l = X(2.5+i*.53); poly([[l,floor+.45,z],[l+side*.3,floor+.45,z],[l+side*.3,floor+.85,z],[l,floor+.85,z]]); c.closePath(); c.globalAlpha = a; c.fillStyle = '#e8701f'; c.fill(); } }
    function turbine({z,side,n}){ const a = fade(z), x = side*(2.6+random(n,1)*.6), hub = 1.25+random(n,2)*.45, spin = time*(1.3+random(n,3))+n;
      face([[x-.11,floor,z],[x+.11,floor,z],[x+.05,hub,z],[x-.05,hub,z]],'#cfcbc3','#f2ebdd',a,1);
      for (let b=0;b<3;b++){ const t = spin+b*Math.PI*2/3, s = Math.sin(t), o = Math.cos(t), at = (r,w) => [x+s*r+o*w, hub+o*r-s*w, z-.05]; face([at(.08,-.04),at(.35,-.11),at(1.5,-.015),at(1.5,.015),at(.1,.05)],'#f2ebdd','#fff',a,1); }
      const [px,py] = P(x,hub,z-.06); c.globalAlpha = a; c.fillStyle = '#e0661a'; c.beginPath(); c.arc(px,py,f/Math.max(.3,z-cam)*.085,0,7); c.fill(); }
    function gate(i){ const z = 10+GAP*i, a = fade(z), d = z-cam; c.globalAlpha = a; c.strokeStyle = '#ff8a3a'; c.lineWidth = Math.min(7,30/d); poly([[-wide,floor,z],[wide,floor,z],[wide,roof,z],[-wide,roof,z]]); c.closePath(); c.stroke();
      }
    function yearSign(i){ const z = 10+GAP*i, d = z-cam; if (d < 1 || d > 22) return; const side = i%2 ? 1 : -1, [x,y] = P(side*1.75,1.15,z), size = Math.min(W*.085,f*.5/d); c.font = `800 ${size}px "Archivo Variable",Archivo,"Arial Black",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = Math.max(0,Math.min(1,(d-1.6)*.7,(22-d)*.3)); c.fillStyle = '#f4efe6'; c.shadowColor = '#000'; c.shadowBlur = 16; c.fillText(GATES[i][0],x,y); c.shadowBlur = 0; c.fillStyle = '#e8691b'; c.fillRect(x-size*.95,y+size*.52,size*1.9*Math.max(0,Math.min(1,(16-d)/10)),Math.max(2,size*.045)); }
    const queue = [...THINGS.map(o => [o.z, () => o.wind ? turbine(o) : factory(o)]), ...GATES.map((_,i) => [10+GAP*i, () => gate(i)])].filter(([z]) => z > cam+.25 && z < cam+58).sort((a,b) => b[0]-a[0]); queue.forEach(([,draw]) => draw()); for (let i=GATES.length-1;i>=0;i--) yearSign(i);   // far things first
    for (let i=0;i<170;i++){ const z = cam+.4+((random(i,1)*40-cam*1.15)%40+40)%40, [x,y] = P((random(i,2)-.5)*8.4,floor+random(i,3)*5.1+Math.sin(time*.7+i)*.1,z), r = Math.min(5,f*.014/(z-cam)); c.globalAlpha = fade(z)*.9; c.fillStyle = i%3?'#ff9a52':'#f2ebdd'; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
    c.globalAlpha = 1; const vig = c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,Math.max(W,H)*.75); vig.addColorStop(0,'rgba(8,8,9,0)'); vig.addColorStop(1,'rgba(8,8,9,.85)'); c.fillStyle = vig; c.fillRect(0,0,W,H);
    const at = Math.max(0,Math.min(GATES.length-1,Math.ceil((cam-9)/GAP))); if (at !== lastGate) { lastGate = at; $('tnote').classList.toggle('right', at%2 === 0); $('tunnelYear').textContent = GATES[at][0]; $('tunnelSay').textContent = GATES[at][1]; }
  };
})();
