'use strict';
// 06-honeycomb.js: The honeycomb background.

/* ========== 4. HONEYCOMB BACKGROUND: more cells burn orange as it gets hotter ========== */
const hexCanvas = $('hex'), hx = hexCanvas.getContext('2d'); let mouse = {x:-999,y:-999};
addEventListener('pointermove', e => { mouse = {x:e.clientX,y:e.clientY}; }, {passive:true});
const random = (a,b) => { const s = Math.sin(a*127.1+b*311.7)*43758.5; return s-Math.floor(s); };   // same cell = same value every time
let hexKey = '';
function drawHex(time, cx, cy, R){
  const W = innerWidth, H = hexCanvas.clientHeight, pulse = calm ? 0 : Math.floor(time*12);
  const key = [W,H,state.hex.toFixed(2),pulse,Math.round(cx),calm?state.shown.toFixed(2)+mouse.x+mouse.y+scrollY:''].join(); if (key === hexKey) return; hexKey = key;
  hexCanvas.style.opacity = state.hex; if (state.hex < .01) return;
  if (hexCanvas.width !== W || hexCanvas.height !== H){ hexCanvas.width = W; hexCanvas.height = H; }
  hx.clearRect(0,0,W,H);
  const s = W > 800 ? 40 : 28, w = s*Math.sqrt(3), h = s*1.5, shift = calm ? 0 : scrollY*.12, first = Math.floor(shift/h)-1;
  for (let r = first; r < first+H/h+3; r++) for (let q = -1; q < W/w+1; q++){
    const x = q*w+(r&1?w/2:0), y = r*h-shift, n = random(q,r), hot = random(q+50,r) < state.shown*(state.earth ? .03 : .065);
    const clear = Math.min(1,Math.max(0,(Math.hypot(x-cx,y-cy)/R-.85)/.7));            // leave space around the Earth
    const near = Math.max(0,1-Math.hypot(x-mouse.x,y-mouse.y)/190);                     // cells light up by the pointer
    hx.globalAlpha = .15+.85*clear; hx.beginPath();
    for (let k = 0; k < 6; k++){ const a = Math.PI/6+k*Math.PI/3; hx.lineTo(x+Math.cos(a)*(s-2.5),y+Math.sin(a)*(s-2.5)); } hx.closePath();
    const g = 19+n*13|0; const lift = near*16, sheen = hx.createLinearGradient(x,y-s,x,y+s); sheen.addColorStop(0,`rgb(${g+11+lift},${g+11+lift},${g+12+lift})`); sheen.addColorStop(.5,`rgb(${g+lift},${g+lift},${g+1+lift})`); sheen.addColorStop(1,`rgb(${g-8},${g-8},${g-7})`); hx.fillStyle = sheen; hx.fill();
    if (hot){ hx.fillStyle = `rgba(204,85,0,${(.2+.16*Math.sin(time*1.4+n*40))})`; hx.fill(); }
    hx.lineWidth = hot||near ? 1.5 : 1; hx.strokeStyle = hot ? 'rgba(224,102,26,.75)' : near ? `rgba(224,102,26,${near})` : 'rgba(150,154,158,.2)'; hx.stroke();
  }
  hx.globalAlpha = 1;
}
