'use strict';
// 15-earth.js: The Earth. This is where Three.js is used.

/* ========== 5. THE PARTICLE EARTH ========== */
// The world map, 320 x 160 land/sea pixels, compressed into text so nothing needs downloading
const MAP = 'eJztmEtPJUUUgE/TSqMijY/EayTTLExcDjtJJPZl5dKfIIkLt8SNTJiki5jIZjLyD/grhZjgwoRZuqMSTFhaSJRG+taRej+6L9xEFybOWUDf6q9P13lWVQP8X4UgAiDmD3GIdYeIZ4/ux9obPEcpWTD4tM9xrKnE6rvbXW0Hs4RaBtKVwnL+9nKMsQwWRN5ZbuxubCT6ntMjOUfD6WcLOVABLATcOvyCGbCQWwGgiKW856TLyJMf5+S4VKClkK7Cs3GgDURz/MF1JV0tFSghOcuUnwrmuWdYvH8XDiI8R3P+p+I+u9VTEfIOVhstFjAxceOF/DNBIxKkiIfYYPX1NiulwZJToabnjsMaC6Yu8vJq96ACgQXoZ/cvET13Zx6xVw1Bmy4c8XCCKAJOcPl3HxHfo6cgGnih3NtwjGWV2ad2f6qhK5UJ3UnTxVijnKmulqGRHJHWXybasAHmbF8YAc+1GW3KVYa7wRJaAKY41rTfRNSJyGGMS+q6hDYHUInHcFtEXC69ZV5dQndhM+oPFlI1UPn4mgo/1tCa0hjBUxrPjcvhhbt0kT8zbrh1eBLZUUBr6kA5q2xN7a6TtyIuh86WlXJRZ3L0K9iLrMhceUpONJ3OeXIezk7I+dnM1zcsd5VEo4FRxCE+1tonMfeFS3uTW9WqqZaYOwvqSA18zCPtfX3KMRxrbsIWSxlz5zLJnL7uMPBzxL0jTDwIXuOX4vjM+zniPsHPrVUXmHfnp5bbjLnbaxNF/Og5ZvzYvZdmEbdrOykWI5GxYsAMnQjGDMBsW0yuywEzwHVIxcHmM8TvDXaVryVc5ThYQbT69kKuDSfSwPLIc28UI8/xkFsUGXzovVw8msIR6VnH5fuV52hoWCcd5PVthWsIBguRjBTxXLSEyBF/XW94roy4vzxHVAkMZRUA/I74IuAQ8WKQ+xULGto0jfsZc5IFPqpd3IqIO8As4aq2l6Was5fqfiOqH24HOBCO0znWYaFb+Wsx17n3ap90WCmDmoWUg3mjWXE3iusScwG63OaP5UoQVdckGLTf5iQP3nuJBYiyrecSjp/G3DnmIApezyXzo84BmjvGDETOfU+z4jg9v5MGQMAB9jhaR9xpJXdDBLPkvUBi7qyYwrktjemSenc16XO2WWs7pPYdgJt0gwWwxr5T/3WeNBXANuiVKJYtJuyib7rDGpDVPkcnOic9R4BkQHtgq4POXL6TDIY5VflEr/o63+dJ35DWlLre0ihua4kOciZ2Lt/pIhvkTHEJ20XIm70dqnJwwOmrUvQ5EXL1vVxl53dquCXRw4KepdNKykq3sjWgz5SX31Zu7KzQTwf01YlF6/AuYNbndB16D62pku1z+lnPyd1bG7css9tJuLLPdY7jQdvLYGtxgIOUG0Namq2zg6ftdhZuPE447vzXIpauHvnmAFc5zk2qPUo4FnErZpTgURIP4jgZN3duwOM0tUTA7VmO4W/p0U8E7yWW4/0jYmfd0WJDrKPbdEkKOO450lvigrRjnouOVn5+meNya0ZwVHNcDUNcuogI+waGNWSew+mcm9K9HH2IK60zHEcHOee08j7OR8iH4AHOhZTg8QDntk4ulUgNPf/5B+fdGMnhJo1HL5BaeA3wSvCbTOOS4Wkcq+JSJ/d821iPuH4vthLqo6mfrLwO8HaoL7XfyhJAPgunvDgTx8IfdHov4zNysfJhN/e5WfWl/WGK0H+ZI6/OxsGM9r6UfyqzBjiqgkyl5PIAx0JOZpncZ7W3vXLlAUfulg172EvbxJUekHuWnTY4miULnD0y9D42JY3ScOnniBjkpe1XYjpHcrlU6QmnX0HsZlrfqpk1rD87a7GfUAXBQToU1RiDw24B6fc8z0UDk0FMnktfyn9K/gaET2I8';
// Big cities, which glow: latitude, longitude
const BIG = [[51.5,-.1],[48.9,2.4],[40.4,-3.7],[52.5,13.4],[41.9,12.5],[55.8,37.6],[41,29],[30,31.2],[6.5,3.4],[-1.3,36.8],[-4.3,15.3],[-26.2,28],[-33.9,18.4],[33.6,-7.6],[5.6,-.2],[9,38.7],[15.6,32.5],[35.7,51.4],[24.7,46.7],[25.2,55.3],[33.3,44.4],[24.9,67],[31.5,74.3],[28.6,77.2],[19.1,72.9],[13,77.6],[13.1,80.3],[22.6,88.4],[23.8,90.4],[13.8,100.5],[10.8,106.7],[1.4,103.8],[-6.2,106.8],[14.6,121],[22.3,114.2],[23.1,113.3],[31.2,121.5],[30.6,114.3],[30.6,104.1],[39.9,116.4],[37.6,127],[35.7,139.7],[34.7,135.5],[-33.9,151.2],[-37.8,145],[-36.8,174.8],[40.7,-74],[43.7,-79.4],[41.9,-87.6],[29.8,-95.4],[32.8,-96.8],[25.8,-80.2],[34.1,-118.2],[37.8,-122.4],[47.6,-122.3],[19.4,-99.1],[4.7,-74.1],[-12,-77],[10.5,-66.9],[-23.6,-46.6],[-22.9,-43.2],[-34.6,-58.4],[-33.4,-70.7],[51.45,-2.6]];
const RAD = Math.PI/180;
const xyz = (lat,lon,r=1) => [Math.cos(lat*RAD)*Math.sin(lon*RAD)*r, Math.sin(lat*RAD)*r, Math.cos(lat*RAD)*Math.cos(lon*RAD)*r];

async function landMap(){
  const bytes = Uint8Array.from(atob(MAP), ch => ch.charCodeAt(0));
  const bits = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  return (lat,lon) => { const i = Math.min(159,Math.floor((90-lat)/180*160))*320+Math.min(319,Math.floor((lon+180)/360*320)); return bits[i>>3]>>(i&7)&1; };
}
async function makeDots(){
  const isLand = await landMap();
  const cities = BIG.map(c => xyz(...c)), list = [];
  for (let i=0,N=60000; i<N; i++){                      // the golden angle (137.5°) spreads dots evenly
    const lat = Math.asin(1-2*(i+.5)/N)/RAD, lon = ((i*137.50776405)%360)-180;
    const jl = lat+(random(i,1)-.5)*1.1, jo = lon+(random(i,2)-.5)*1.1;                   // soften blocky coastlines
    if (!isLand(Math.max(-90,Math.min(90,jl)),Math.max(-180,Math.min(179.9,jo)))) continue;
    const p = xyz(lat,lon); let glow = 0; for (const c of cities) glow = Math.max(glow,1-(1-(p[0]*c[0]+p[1]*c[1]+p[2]*c[2]))*700);
    list.push([...p,Math.max(0,glow)]);
  }
  return list;
}

async function makeEarth(){
  const canvas = $('earth'), hud = $('hud'), c = hud.getContext('2d'), dots = await makeDots(), dpr = Math.min(devicePixelRatio,2);
  let W=1,H=1,f=1,tx=.35,ty=-.3,rx=tx,ry=ty,idle=true,drag=null,spots=[],gl=null,flatShown=false; const view = {...state.view};
  const resize = () => { W=canvas.clientWidth; H=canvas.clientHeight; hud.width=W*dpr; hud.height=H*dpr; c.setTransform(dpr,0,0,dpr,0,0); gl?.resize(W,H); };
  new ResizeObserver(() => { if (canvas.clientWidth) resize(); }).observe(canvas); resize();

  // Turn a point with the globe, then work out where it lands on screen
  function project([x,y,z]){ const x1=x*Math.cos(ry)+z*Math.sin(ry), z1=z*Math.cos(ry)-x*Math.sin(ry), y2=y*Math.cos(rx)-z1*Math.sin(rx), z2=y*Math.sin(rx)+z1*Math.cos(rx), depth=view.z-z2, k=f/Math.max(.02,depth);
    return [W/2+(view.x+x1)*k, H/2-(view.y+y2)*k, z2, depth]; }

  // Backup Earth: plain 2D canvas, used if 3D is blocked or slow to arrive
  function flatEarth(cx,cy,R){
    flatShown = true; const heat = Math.max(0,Math.min(1,state.shown/2.4)), mix = (a,b) => Math.round(a+(b-a)*heat);
    if (view.z > 1.05) { const halo = c.createRadialGradient(cx,cy,R*.8,cx,cy,R*1.3); halo.addColorStop(0,'rgba(204,85,0,0)'); halo.addColorStop(.38,`rgba(204,85,0,${.25+heat*.3})`); halo.addColorStop(1,'rgba(204,85,0,0)'); c.fillStyle=halo; c.fillRect(0,0,W,H); }
    c.strokeStyle='rgba(190,150,120,.16)'; c.lineWidth=1; c.beginPath();
    const inside = view.z < 1.02; let pen = false;
    const go = (p,start) => { const [x,y,,depth] = project(p); if (depth < .08) { pen = false; return; } start||!pen ? c.moveTo(x,y) : c.lineTo(x,y); pen = true; };
    for (let a=-75;a<=75;a+=15) for (let l=0;l<=360;l+=8) go(xyz(a,l),l===0);
    for (let l=0;l<360;l+=15) for (let a=-88;a<=88;a+=8) go(xyz(a,l),a===-88);
    c.stroke();
    for (let i=0;i<dots.length;i+=W>800?1:2){ const d=dots[i],[x,y,z,depth]=project(d); if (depth<.08||x<0||y<0||x>W||y>H) continue;
      const near=inside||z>.1, on=d[3]>.3&&near, s=Math.min(14,Math.max(1.1,f*.006/depth)), r=on?s*1.4:s;
      c.fillStyle = on?`rgba(255,150,70,${.5+d[3]*.5})`:`rgba(${mix(190,240)},${mix(184,100)},${mix(176,30)},${near?.85:.1})`; c.fillRect(x-r/2,y-r/2,r,r); }
  }
  function drawHud(cx,cy,R){
    c.textBaseline='middle';
    if (state.dial>.02){                                   // ring chart: one tick per year, longer = hotter
      const r0=R*1.22; c.font='500 12px "Chakra Petch",sans-serif'; c.textAlign='center';
      TEMPS.forEach((t,i)=>{ const a=(-240+i/145*300)*RAD,on=i===state.yearIndex,len=R*(.02+Math.max(0,t)*.11)+(on?R*.05:0),x=Math.cos(a),y=Math.sin(a);
        c.strokeStyle=on?'#f2ebdd':colour(t); c.lineWidth=on?3:Math.max(1,R*.008); c.globalAlpha=state.dial*(i<=state.yearIndex?1:.18);
        c.beginPath(); c.moveTo(cx+x*r0,cy+y*r0); c.lineTo(cx+x*(r0+len),cy+y*(r0+len)); c.stroke();
        if ([0,40,80,120].includes(i)&&R>130){ c.globalAlpha=state.dial; c.fillStyle='#b4b4b2'; c.fillText(START+i,cx+x*(r0-R*.08),cy+y*(r0-R*.08)); } });
      c.globalAlpha=1;
    }
    spots=[];
    if (state.cities>.1) CITIES.forEach(([name,lat,lon],i)=>{ // city markers
      const [x,y,z]=project(xyz(lat,lon,1.02)), on=state.city===i; if(z<.2) return; c.globalAlpha=state.cities; c.strokeStyle=c.fillStyle='#f2ebdd'; c.lineWidth=1.5; c.shadowColor='#000'; c.shadowBlur=8; c.textAlign='left';
      if(on) for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ c.beginPath(); c.moveTo(x+a*15,y+b*7); c.lineTo(x+a*15,y+b*15); c.lineTo(x+a*7,y+b*15); c.stroke(); }
      c.font=`${on?600:500} ${on?15:13}px "Chakra Petch",sans-serif`; c.fillText(name,x+(on?23:12),y-(on?8:0));
      if(on){ c.font='500 12px "Chakra Petch",sans-serif'; c.fillText(`${Math.abs(lat).toFixed(1)}°${lat<0?'S':'N'} ${Math.abs(lon).toFixed(1)}°${lon<0?'W':'E'}`,x+23,y+9); }
      c.beginPath(); c.arc(x,y,on?3:5,0,7); on?c.fill():c.stroke(); c.globalAlpha=1; c.shadowBlur=0; spots.push({x,y,i}); });
  }
  const tilt = v => tx = Math.max(-1.3,Math.min(1.3,v));
  canvas.onpointerdown = e => { drag={x:e.clientX,y:e.clientY,m:0}; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if(!drag) return; const dx=e.clientX-drag.x,dy=e.clientY-drag.y; idle=false; ty+=dx*.005; if(e.pointerType==='mouse') tilt(tx+dy*.005); drag={x:e.clientX,y:e.clientY,m:drag.m+Math.abs(dx)+Math.abs(dy)}; };
  canvas.onpointercancel = () => drag=null;
  canvas.onpointerup = e => { const click=drag&&drag.m<6; drag=null; if(!click) return; const hit=spots.map(s=>({...s,d:Math.hypot(s.x-e.clientX,s.y-e.clientY)})).sort((a,b)=>a.d-b.d)[0]; if(hit&&hit.d<28) visit(hit.i); };
  canvas.onkeydown = e => { const k={ArrowLeft:[0,-.2],ArrowRight:[0,.2],ArrowUp:[-.15,0],ArrowDown:[.15,0]}[e.key]; if(!k) return; e.preventDefault(); idle=false; tilt(tx+k[0]); ty+=k[1]; };
  canvas.addEventListener('webglcontextlost', () => gl=null);
  turnTo = (lat,lon) => { idle=false; tilt(lat*RAD); const T=2*Math.PI; const now=ty+state.view.spin; ty+=((-lon*RAD-now+Math.PI)%T+T)%T-Math.PI; };

  let last = performance.now(), time = 0, failed = false; const began = last;
  (function frame(){                                       // runs every frame; dt keeps speed the same on slow computers
    requestAnimationFrame(frame);
    const t=performance.now(), dt=Math.min(.5,(t-last)/1000), ease=calm?1:1-Math.exp(-dt*5); last=t; if(!calm) time+=dt;
    if(idle&&!calm) ty+=dt*.07; const tRx=tx+state.view.pitch, tRy=ty+state.view.spin; rx+=(tRx-rx)*ease; ry+=(tRy-ry)*ease; state.shown+=(state.target-state.shown)*ease;
    for(const k in view) view[k]+=(state.view[k]-view[k])*ease;
    f=H/2/Math.tan(view.fov/2*RAD);
    const cx=W/2+view.x/view.z*f, cy=H/2-view.y/view.z*f, R=f/Math.sqrt(Math.max(.02,view.z**2-1));
    drawLake(time); drawMelt(time); drawForest(time); drawTunnel(time); drawData(time); drawCity(time); drawLive(time); if (state.skyline > .99 || state.data > .99 || state.lake > .99 || state.melt > .99 || state.tunnel > .99 || state.forest > .99) return;   // Earth is hidden, so skip it
    drawHex(time, state.earth?cx:-9999, cy, state.earth?R:1); if (!state.earth) return;
    c.clearRect(0,0,W,H);
    if (gl) { try { gl.draw(view,rx,ry,time,dt); } catch(e) { console.warn(e); gl=null; failed=true; } }
    if (!gl && (failed || t-began>1200)) flatEarth(cx,cy,R);
    drawHud(cx,cy,R);
  })();
  try { const g = await make3D(canvas,dots,dpr,()=>flatShown); g.resize(W,H); gl = g; $('msg').textContent = 'Drag to turn the Earth'; }
  catch(e){ console.warn(e); failed = true; $('msg').textContent = 'Drag to turn the Earth (simple version: 3D is blocked here)'; }
}

// The full 3D version (Three.js)
async function make3D(canvas, list, dpr, alreadySeen){
  let THREE; for (const site of ['https://cdn.jsdelivr.net/npm/','https://unpkg.com/']) { try { THREE = await import(site+'three@0.160.0/build/three.module.min.js'); break; } catch(e){ console.warn(e); } }
  if (!THREE) throw new Error('Three.js could not be downloaded');
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true}); renderer.setPixelRatio(dpr);
  let broken = false; renderer.debug.onShaderError = () => { broken = true; };   // if the graphics card refuses, use the backup Earth
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35,1,.01,60), earth = new THREE.Group(), cloud = new THREE.Group(); scene.add(earth,cloud);
  const V = (...a) => new THREE.Vector3(...xyz(...a));
  const U = {heat:{value:0}, time:{value:0}, size:{value:1}, inside:{value:0}, shown:{value:calm||alreadySeen()?1:0}};   // values shared with the shaders
  function points(pos, glow, vert, frag, parent){
    const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('glow',new THREE.Float32BufferAttribute(glow,1));
    const p = new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
      vertexShader:`attribute float glow; uniform float heat,time,size,shown,inside; varying float g,a; float rnd(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);} `+vert,
      fragmentShader:`uniform float heat; varying float g,a; `+frag}));
    p.frustumCulled = false; parent.add(p);
  }
  // Dotted continents
  points(list.flatMap(d=>d.slice(0,3)), list.map(d=>d[3]), `void main(){ g=glow; vec3 p=position; float r=rnd(p);
      p*=1.+max(0.,heat)*.04*r*r*(1.+.5*sin(time*1.5+r*40.));                              // hotter = dots break away
      p=mix(p*(2.5+r*4.),p,smoothstep(0.,1.,clamp(shown*1.6-r*.6,0.,1.)));                  // fly in at the start
      vec4 mv=modelViewMatrix*vec4(p,1.); vec3 n=normalize(mat3(modelViewMatrix)*normalize(position));
      a=mix(.1,.9,smoothstep(-.1,.35,dot(n,normalize(-mv.xyz))));                           // far side is fainter...
      a=mix(a,.85,inside);                                                                  // ...unless we are inside
      gl_Position=projectionMatrix*mv; gl_PointSize=size*(1.+glow*.6)/max(-mv.z,.3); }`,
    `void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard;
      vec3 c=mix(mix(vec3(.66,.64,.61),vec3(1.,.36,.06),clamp(heat/2.,0.,1.)),vec3(.95,.38,.08),g);
      gl_FragColor=vec4(c*(1.+g*.2),a*(.65+g*.35)*smoothstep(.5,.28,d)); }`, earth);
  // Embers drifting around it
  const pos = [], glow = [];
  for (let i=0;i<1100;i++){ const p = new THREE.Vector3().randomDirection().multiplyScalar(i<220 ? .25+Math.random()*.7 : 1.12+Math.random()**2*1.9); pos.push(p.x,p.y,p.z); glow.push(Math.random()); }
  points(pos,glow,`void main(){ g=glow; float t=time*(.04+glow*.06),c=cos(t),s=sin(t); vec3 p=position; p.xz=mat2(c,-s,s,c)*p.xz; p*=1.+heat*.05*sin(time+glow*30.);
      vec4 mv=modelViewMatrix*vec4(p,1.); a=(.4+.25*sin(time*1.3+glow*60.))*shown; gl_Position=projectionMatrix*mv; a*=smoothstep(.05,.5,-mv.z); gl_PointSize=size*(.9+glow*glow*3.)/max(-mv.z,.3); }`,
    `void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(1.,.47,.14,a*pow(max(0.,1.-d),2.)); }`, cloud);
  // Transparent wireframe grid
  const line = [];
  for (let a=-75;a<=75;a+=15) for (let l=0;l<360;l+=4) line.push(V(a,l,.995),V(a,l+4,.995));
  for (let l=0;l<360;l+=15) for (let a=-88;a<88;a+=4) line.push(V(a,l,.995),V(a+4,l,.995));
  earth.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(line),new THREE.LineBasicMaterial({color:0xc98a5a,transparent:true,opacity:.18,depthWrite:false})));
  // Atmosphere: a glowing edge
  const air = new THREE.Mesh(new THREE.SphereGeometry(1.2,64,48),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,
    vertexShader:`varying vec3 n,v; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }`,
    fragmentShader:`uniform float heat,shown; varying vec3 n,v; void main(){ vec3 m=normalize(n); float f=-dot(m,normalize(v)); float edge=f<.55?pow(max(f,0.)/.55,3.):max(0.,1.-(f-.55)*2.6);
      float side=.35+.65*smoothstep(-.6,.9,m.x*.5-m.y*.6+.2); gl_FragColor=vec4(vec3(.95,.38,.06),edge*edge*.5*side*shown*(.6+heat*.25)); }`})); scene.add(air);
  return {
    resize(W,H){ renderer.setSize(W,H,false); camera.aspect=W/H; camera.updateProjectionMatrix(); this.H=H; },
    draw(view,rx,ry,time,dt){ camera.position.z=view.z; camera.fov=view.fov; camera.updateProjectionMatrix(); U.size.value=this.H/2/Math.tan(view.fov/2*RAD)*dpr*.0132; U.inside.value=Math.max(0,Math.min(1,(1.1-view.z)*4)); for(const o of [earth,air,cloud]) o.position.set(view.x,view.y,0); earth.rotation.set(rx,ry,0);
      U.heat.value=Math.max(0,state.shown); U.time.value=time; U.shown.value=Math.min(1,U.shown.value+dt/2.5); renderer.render(scene,camera); if (broken) throw new Error('Shader failed'); }
  };
}
