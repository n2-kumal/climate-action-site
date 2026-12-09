'use strict';
// 11-scenes.js: Runs the four shaders above.

// Runs any full-screen shader. look() says how visible it is and where the camera is.
function fullScreen(id, code, look){
  const cv = $(id), g = cv.getContext('webgl',{antialias:false,powerPreference:'high-performance'}); if (!g) return () => {};
  const part = (type,src) => { const x = g.createShader(type); g.shaderSource(x,src); g.compileShader(x); return x; };
  const ext = g.getExtension('KHR_parallel_shader_compile'), prog = g.createProgram(), frag = part(g.FRAGMENT_SHADER,code);
  g.attachShader(prog,part(g.VERTEX_SHADER,'attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }')); g.attachShader(prog,frag); g.linkProgram(prog);   // prepared in the background, so the page doesn't freeze
  let ready = false, dead = false, u, quality = id === 'melt' ? .75 : .95, prev = 0, slow = 0; const now = {s:0,land:1,dive:0}, born = performance.now();
  function start(){
    if (ext ? !g.getProgramParameter(prog,ext.COMPLETION_STATUS_KHR) : performance.now()-born < 1500) return;
    if (!g.getProgramParameter(prog,g.LINK_STATUS)) { dead = true; window.sceneError = id+': '+g.getShaderInfoLog(frag)+g.getProgramInfoLog(prog); console.warn(window.sceneError); return; }
    g.useProgram(prog); g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); const loc = g.getAttribLocation(prog,'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
    const at = n => g.getUniformLocation(prog,n); u = {res:at('res'),t:at('t'),s:at('s'),land:at('land'),dive:at('dive')}; ready = true;
  }
  return time => {
    if (dead) return; if (!ready) { start(); if (!ready) return; }
    const want = look(); cv.style.opacity = want.show; cv.style.visibility = want.show > .005 ? 'visible' : 'hidden'; if (want.show < .005) { prev = 0; return; }
    const clock = performance.now(), took = clock-prev; if (prev && took > 45 && took < 600 && ++slow > 12 && quality > .3) { quality *= .8; slow = 0; } prev = clock;   // slow computer? draw fewer pixels
    const w = Math.round(cv.clientWidth*quality), h = Math.round(cv.clientHeight*quality); if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; g.viewport(0,0,w,h); }
    for (const k in now) { now[k] += (want[k]-now[k])*(calm?1:.14); g.uniform1f(u[k],now[k]); } g.uniform2f(u.res,w,h); g.uniform1f(u.t,time); g.drawArrays(g.TRIANGLES,0,3);
  };
}
const lakeScene = fullScreen('lake', LAKE, () => ({show:state.lake, s:state.lakeScroll, land:state.lakeLand, dive:state.lakePlunge}));
const drawCity = fullScreen('skyline', CITY, () => ({show:state.skyline, s:state.heat, land:state.skyLand, dive:state.solving ? state.wipe : 0}));
const drawMelt = fullScreen('melt', MELT, () => ({show:state.melt, s:state.meltScroll, land:state.meltLand, dive:state.meltDive}));
const drawForest = fullScreen('forest', FOREST, () => ({show:state.forest, s:state.forestScroll, land:state.forestLand, dive:state.forestDive}));
