'use strict';
// 13-chart.js: The data animation: one mark per year.

/* ========== 4f. DATA ANIMATION: 146 marks, one per year, that rearrange into four charts ========== */
const drawData = (() => {
  const cv = $('data'), c = cv.getContext('2d'), N = TEMPS.length; let pos = 0;
  const rank = new Map([...TEMPS.keys()].sort((a,b) => TEMPS[a]-TEMPS[b]).map((year,place) => [year,place]));   // 0 = coldest year
  const ease = v => { v = Math.max(0,Math.min(1,v)); return v*v*(3-2*v); }, mix = (a,b,k) => a.map((v,i) => v+(b[i]-v)*k);
  return time => {
    cv.style.opacity = state.data; cv.style.visibility = state.data > .005 ? 'visible' : 'hidden'; if (state.data < .005) return;
    const W = cv.clientWidth, H = cv.clientHeight, q = Math.min(devicePixelRatio,2); if (cv.width !== Math.round(W*q)) cv.width = Math.round(W*q); if (cv.height !== Math.round(H*q)) cv.height = Math.round(H*q); c.setTransform(q,0,0,q,0,0);
    pos += (state.dataScroll-pos)*(calm?1:.1); const stage = [1,2,3].reduce((sum,j) => sum+Math.max(0,Math.min(1,(pos-j/4)*5.5)),0);      // 0 dots, 1 stripes, 2 bars, 3 ranked
    c.globalAlpha = 1; c.fillStyle = '#0d0e0f'; c.fillRect(0,0,W,H); const warm = c.createRadialGradient(W*.8,H*.4,0,W*.8,H*.4,W*.6); warm.addColorStop(0,'rgba(204,85,0,.16)'); warm.addColorStop(1,'rgba(204,85,0,0)'); c.fillStyle = warm; c.fillRect(0,0,W,H);
    const phone = W < 801, L = Math.max(20,Math.min(104,W*.06))+(phone?22:34), Rt = W-(phone?20:Math.min(104,W*.06)+40), top = phone?80:100, bot = H*(phone?.56:.63), step = (Rt-L)/N, lo = -.25, hi = 1.65, Y = t => bot-(t-lo)/(hi-lo)*(bot-top);
    // axes appear with the bars
    const ax = ease(stage-1.2); c.font = '500 13px "Chakra Petch",sans-serif'; c.textBaseline = 'middle'; if (ax > 0) for (const t of [0,.5,1,1.5]) { c.globalAlpha = ax*(t ? .22 : .6); c.strokeStyle = '#f4efe6'; c.lineWidth = 1; c.beginPath(); c.moveTo(L,Y(t)); c.lineTo(Rt,Y(t)); c.stroke(); c.globalAlpha = ax; c.fillStyle = '#bdb9b2'; c.textAlign = 'right'; c.fillText(t ? '+'+t+'°' : '0°',L-8,Y(t)); }
    const yl = Math.max(0,Math.min(1,(stage-.7)*4,(2.35-stage)*4)); if (yl > 0) { c.globalAlpha = yl; c.fillStyle = '#bdb9b2'; c.textAlign = 'center'; for (const y of phone?[1900,1960,2020]:[1880,1900,1920,1940,1960,1980,2000,2020]) c.fillText(y,L+(y-START+.5)*step,bot+20); }
    const sorted = ease(stage-2.1); if (sorted > 0) { c.globalAlpha = sorted; c.fillStyle = '#bdb9b2'; c.textAlign = 'left'; c.fillText('coldest year',L,bot+20); c.textAlign = 'right'; c.fillText('hottest year',Rt,bot+20); }
    const cx = (L+Rt)/2, cy = (top+bot)/2-H*.02, rad = Math.min((bot-top)*.5,(Rt-L)*.42), dot = Math.max(4,rad*.052); let hover = -1, near = 1e9; const marks = [], shade = [], fly = Math.max(0,Math.min(1,pos/.23)), eyeZ = -2.2+fly*12.4, roll = (calm?0:time*.07)-fly*2.6, focal = Math.min(H,W)*.62;
    for (let i=0;i<N;i++){
      const t = TEMPS[i], lag = i/N*.45, k = n => ease((stage-n)*1.5-lag), dz = i/N*15-eyeZ, far = Math.max(.16,dz), zoom = focal/far, ang = i*.36+roll, rr = .5+Math.max(-.25,t)*.62, pr = Math.max(1.5,Math.min(90,zoom*.055)), bar = Math.max(1.5,step*.78);
      // each layout gives a box: left, top, width, height, corner
      let b = [cx+Math.cos(ang)*rr*zoom-pr,cy+Math.sin(ang)*rr*zoom-pr,pr*2,pr*2,pr]; const seenK = dz < .16 ? 0 : Math.min(1,(dz-.16)*2)*Math.max(.16,1-dz/17); shade.push(seenK+(1-seenK)*k(0));
      b = mix(b,[L+i*step,top,step+.6,bot-top,0],k(0));
      const y0 = Y(0), y1 = Y(t); b = mix(b,[L+i*step+(step-bar)/2,Math.min(y0,y1),bar,Math.max(2,Math.abs(y1-y0)),Math.min(2,bar/2)],k(1));
      b = mix(b,[L+rank.get(i)*step+(step-bar)/2,Math.min(y0,y1),bar,Math.max(2,Math.abs(y1-y0)),Math.min(2,bar/2)],k(2)); marks.push(b);
      const mx = b[0]+b[2]/2, my = b[1]+b[3]/2, flat = stage > .6, d = flat ? (mouse.y > top-20 && mouse.y < bot+20 ? Math.abs(mouse.x-mx) : 1e9) : Math.hypot(mouse.x-mx,mouse.y-my); if (d < near && d < (flat?step*2:b[2]*.7) && shade[i] > .2) { near = d; hover = i; }
    }
    const spiral = 1-ease(stage*3); if (spiral > .01) { c.lineWidth = 1.2; c.strokeStyle = '#e8691b'; c.globalAlpha = spiral*.4; c.beginPath(); let pen = false; marks.forEach((b,i) => { const dz = i/N*15-eyeZ; if (dz < .3) { pen = false; return; } const x = b[0]+b[2]/2, y = b[1]+b[3]/2; pen ? c.lineTo(x,y) : c.moveTo(x,y); pen = true; }); c.stroke();
      for (let i=0;i<N;i+=20){ const dz = i/N*15-eyeZ; if (dz < .7) continue; const b = marks[i], size = Math.min(44,focal/dz*.085); if (size < 9) continue; c.globalAlpha = spiral*Math.min(1,(dz-.7)*2)*Math.max(.2,1-dz/12); c.fillStyle = '#f4efe6'; c.textAlign = 'left'; c.font = `600 ${size}px "Chakra Petch",sans-serif`; c.fillText(START+i,b[0]+b[2]+size*.3,b[1]+b[3]/2); } }
    marks.forEach((b,i) => { const hot = N-i <= 11; c.globalAlpha = shade[i]*(hover >= 0 && hover !== i ? .45 : 1)*(hot ? 1 : 1-sorted*.55); c.fillStyle = hover === i ? '#f4efe6' : sorted > .5 && !hot ? '#8f8b85' : colour(TEMPS[i]*1.15); c.beginPath(); c.roundRect ? c.roundRect(b[0],b[1],b[2],b[3],b[4]) : c.rect(b[0],b[1],b[2],b[3]); c.fill(); });
    if (sorted > .6 && !phone) { const first = N-11, x0 = marks[N-1][0], xs = L+first*step; c.globalAlpha = (sorted-.6)*2.5; c.fillStyle = c.strokeStyle = '#ff9a52'; c.lineWidth = 2; c.beginPath(); c.moveTo(xs,top-14); c.lineTo(Rt,top-14); c.stroke(); c.textAlign = 'right'; c.font = '600 15px "Chakra Petch",sans-serif'; c.fillText('2015 to 2025',Rt,top-30); }
    if (hover >= 0) { const b = marks[hover], text = `${START+hover}  ${sign(TEMPS[hover])}C`; c.globalAlpha = 1; c.font = '600 17px "Chakra Petch",sans-serif'; const w = c.measureText(text).width+24, x = Math.max(10,Math.min(W-w-10,b[0]+b[2]/2-w/2)), y = Math.max(62,b[1]-44); c.fillStyle = '#f4efe6'; c.fillRect(x,y,w,32); c.fillStyle = '#160a04'; c.textAlign = 'left'; c.fillText(text,x+12,y+17); }
    c.globalAlpha = 1;
  };
})();
