'use strict';
// 04-sound.js: A different sound for each chapter, made with Web Audio.

// SOUND (Web Audio). Nothing is recorded: every sound is made from oscillators and noise, with a different scene for each chapter.
let audio = null, master, level, echo, noiseData, playing = null, chapterNow = 'start';
const rand = (a,b) => a+Math.random()*(b-a), pickOne = list => list[Math.floor(Math.random()*list.length)];
function startAudio(){
  audio = new (window.AudioContext || window.webkitAudioContext)(); const squash = audio.createDynamicsCompressor(); master = audio.createGain(); level = audio.createAnalyser(); level.fftSize = 256; master.gain.value = 0;
  master.connect(squash).connect(level).connect(audio.destination);
  noiseData = audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate); const d = noiseData.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  const room = audio.createBuffer(2,audio.sampleRate*2.8,audio.sampleRate); for (let ch=0;ch<2;ch++){ const r = room.getChannelData(ch); for (let i=0;i<r.length;i++) r[i] = (Math.random()*2-1)*(1-i/r.length)**3; }
  echo = audio.createConvolver(); echo.buffer = room; const wet = audio.createGain(); wet.gain.value = .5; echo.connect(wet).connect(master);       // reverb, so it sounds like a place
}
// A small toolbox each scene plays with
function toolbox(){
  const bus = audio.createGain(), send = audio.createGain(), live = [], beats = {}; bus.gain.value = 0; bus.connect(master); send.gain.value = 0; send.connect(echo);
  const wobble = (param,speed,amount) => { if (!speed || !amount) return; const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = speed; g.gain.value = amount; o.connect(g).connect(param); o.start(); live.push(o); };
  const filter = (type,f,q=1) => { const b = audio.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const route = (node,pan,wet) => { const p = audio.createStereoPanner(); p.pan.value = pan; node.connect(p); p.connect(bus); if (wet) { const g = audio.createGain(); g.gain.value = wet; p.connect(g).connect(send); } };
  return { bus, send, live,
    drone(f,type,v,{cut,speed,depth} = {}){ const o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; wobble(g.gain,speed,depth); (cut ? o.connect(filter('lowpass',cut)) : o).connect(g).connect(bus); o.start(); live.push(o); return g.gain; },
    air(type,f,q,v,{speed,sweep} = {}){ const s = audio.createBufferSource(), b = filter(type,f,q), g = audio.createGain(); s.buffer = noiseData; s.loop = true; g.gain.value = v; wobble(b.frequency,speed,sweep); s.connect(b).connect(g).connect(bus); s.start(0,Math.random()*2); live.push(s); return g.gain; },
    ping(f,{to = f,d = .4,v = .1,type = 'sine',pan = 0,wet = .4,later = 0} = {}){ const t = audio.currentTime+later, o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.006); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g); route(g,pan,wet); o.start(t); o.stop(t+d+.05); },
    hit({type = 'bandpass',f = 1000,q = 1,d = .1,v = .2,pan = 0,wet = .3,later = 0} = {}){ const t = audio.currentTime+later, s = audio.createBufferSource(), g = audio.createGain(); s.buffer = noiseData; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+Math.min(.4,d*.2)); g.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(filter(type,f,q)).connect(g); route(g,pan,wet); s.start(t,Math.random()*2); s.stop(t+d+.05); },
    chance: perSecond => Math.random() < perSecond*.1,
    every(name,seconds,fn){ const t = audio.currentTime; if (!beats[name] || t-beats[name] > seconds*4) beats[name] = t; if (t >= beats[name]) { beats[name] += seconds; fn(); } },
    fade: (param,v) => param.setTargetAtTime(v,audio.currentTime,.4) };
}
const chirp = k => { const f = rand(2200,4200), pan = rand(-.9,.9), n = Math.floor(rand(2,6)); for (let i=0;i<n;i++) k.ping(f*rand(.92,1.08),{to:f*rand(1.15,1.5),d:.07,v:.12,pan,wet:.7,later:i*.11}); };
const fireNow = () => { const s = state.forestScroll, e = x => { x = Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }; return e((s-.32)/.2)*(1-e((s-.7)/.18)); };
const SOUNDS = {
  start:{ begin:k => { k.drone(110,'sine',.08); k.drone(110.6,'sawtooth',.045,{cut:620,speed:.08,depth:.025}); k.drone(220.5,'sine',.04,{speed:.05,depth:.035}); k.drone(329.6,'triangle',.018,{speed:.09,depth:.016}); k.air('bandpass',620,.6,.08,{speed:.06,sweep:250}); }, tick:k => k.chance(.2) && k.ping(pickOne([880,1320,1760]),{d:3,v:.04,pan:rand(-1,1),wet:1}) },            // deep space
  record:{ begin:k => { k.drone(130.8,'triangle',.06); k.drone(196,'sine',.035,{speed:.1,depth:.03}); }, tick:k => k.every('tick',.5,() => k.ping(2100,{to:1500,d:.035,v:.14,wet:.2})) },                                                                                                                                          // ticking clock
  place:{ begin:k => [196,246.9,293.7,369.9].forEach((f,i) => k.drone(f,'triangle',.035,{speed:.07+i*.03,depth:.025})), tick:k => k.chance(.35) && k.ping(pickOne([784,987.8,1174.7]),{d:1.4,v:.05,pan:rand(-.7,.7),wet:1}) },                                                                                                     // soft travel pad
  'lake-chapter':{ begin:k => { k.air('bandpass',620,.7,.34,{speed:.11,sweep:330}); k.drone(196,'sine',.025); }, tick:k => { if (k.chance(.25+state.lakeScroll*.7)) { const pan = rand(-.9,.9); k.hit({f:rand(1800,4200),q:8,d:.07,v:.5,pan,wet:.6}); k.ping(rand(450,950),{to:120,d:.55,v:.12,pan,wet:.9}); } } },                       // wind and cracking ice
  'melt-chapter':{ begin:k => { k.air('bandpass',560,.5,.24,{speed:.2,sweep:160}); k.drone(146.8,'sine',.025); }, tick:k => { if (k.chance(1.4+state.meltScroll*3)) { const f = rand(700,1600); k.ping(f,{to:f*1.7,d:.1,v:.16,pan:rand(-.9,.9),wet:.8}); } if (k.chance(.08)) k.hit({type:'lowpass',f:260,d:2.6,v:.9,wet:.8}); } },       // dripping and calving
  'tunnel-chapter':{ begin:k => { k.engine = k.drone(98,'sawtooth',.1,{cut:520}); k.wind = k.air('bandpass',760,.9,0,{speed:.35,sweep:380}); }, tick:k => { const clean = Math.max(0,Math.min(1,(state.tunnelZ-38)/45)); k.fade(k.engine,.09*(1-clean)); k.fade(k.wind,.4*clean); if (clean < .9) { k.every('thump',.75,() => k.ping(150,{to:62,d:.26,v:.42*(1-clean),wet:.2})); k.every('clank',1.5,() => k.hit({f:1100,q:6,d:.16,v:.3*(1-clean),pan:rand(-.6,.6),wet:.7})); } } },   // factory turning into wind
  'data-chapter':{ begin:k => { k.drone(196,'sine',.018); k.n = 0; }, tick:k => k.every('note',.2,() => { const at = Math.min(145,Math.max(0,Math.round(state.dataScroll*130)+(k.n++%12))); k.ping(293.7*2**(Math.round(TEMPS[at]*14)/12),{d:.32,v:.16,type:'triangle',pan:at/73-1,wet:.5}); }) },                                                  // the temperatures as a melody
  live:{ begin:k => { k.drone(100,'sawtooth',.045,{cut:700}); k.drone(200,'sine',.05,{speed:.4,depth:.015}); k.drone(300,'sine',.025); }, tick:k => k.chance(3.5) && k.ping(rand(1800,5200),{to:rand(900,6000),d:.045,v:.07,pan:rand(-1,1),wet:.4}) },                                                                                         // mains hum and sparks
  evidence:{ begin:k => k.drone(165,'sine',.022), tick:k => k.every('heart',1.15,() => { k.ping(170,{to:64,d:.2,v:.5,wet:.25}); k.ping(140,{to:58,d:.22,v:.36,wet:.25,later:.27}); }) },                                                                                                                                                             // heartbeat
  'forest-chapter':{ begin:k => { k.air('bandpass',900,.6,.2,{speed:.09,sweep:350}); k.roar = k.air('bandpass',380,.5,0,{speed:.8,sweep:90}); }, tick:k => { const fire = fireNow(); k.fade(k.roar,fire*.5); if (k.chance(1.6*(1-fire))) chirp(k); if (k.chance(9*fire)) k.hit({f:rand(1500,5200),q:2,d:.02,v:.5,pan:rand(-1,1),wet:.1}); } },   // birds, then fire, then birds
  goal:{ begin:k => [130.8,196,261.6,329.6].forEach((f,i) => k.drone(f,'sawtooth',.03,{cut:620,speed:.06+i*.02,depth:.02})), tick:k => k.every('swell',6,() => k.hit({type:'bandpass',f:1400,q:.7,d:4,v:.12,wet:1})) },                                                                                                                         // rising chord
  action:{ begin:k => { k.drone(130.8,'triangle',.035); k.n = 0; }, tick:k => k.every('arp',.3,() => k.ping([261.6,329.6,392,523.3,659.3,523.3,392,329.6][k.n++%8],{d:.5,v:.16,pan:Math.sin(k.n*.6)*.5,wet:.7})) },                                                                                                                                 // hopeful pattern
  future:{ begin:k => { k.air('bandpass',420,.5,.16); k.bad1 = k.drone(146.8,'sawtooth',0,{cut:640}); k.bad2 = k.drone(155.6,'sawtooth',0,{cut:640}); k.good = [220,277.2,329.6].map(f => k.drone(f,'triangle',0)); }, tick:k => { const h = state.heat; k.fade(k.bad1,h*.11); k.fade(k.bad2,h*h*.11); k.good.forEach(g => k.fade(g,(1-h)*(1-h)*.06)); } },   // tense or calm, depending on your choice
  solve:{ begin:k => SOUNDS.future.begin(k), tick:k => { const h = state.wipe; k.fade(k.bad1,h*.1); k.fade(k.bad2,h*h*.1); k.good.forEach(g => k.fade(g,(1-h)*(1-h)*.07)); } },            // polluted or clean, depending on where you drag
  act:{ begin:k => [174.6,220,261.6,349.2].forEach((f,i) => k.drone(f,'sine',.028,{speed:.05+i*.02,depth:.02})), tick:k => k.chance(.45) && k.ping(pickOne([698.5,880,1046.5]),{d:2.4,v:.05,pan:rand(-.6,.6),wet:1}) },                                                                                                                        // warm ending
  sources:{ begin:() => {}, tick:() => {} }                                                                                                                                                                                                                                                                                                  // silence for reading
};
function playScene(id){
  chapterNow = id; if (!state.sound || playing?.id === id) return; const t = audio.currentTime;
  if (playing) { const old = playing.kit; for (const g of [old.bus,old.send]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0,t,.45); } setTimeout(() => { old.live.forEach(n => { try { n.stop(); } catch {} }); old.bus.disconnect(); old.send.disconnect(); },2600); }
  const kit = toolbox(); (SOUNDS[id] ?? SOUNDS.sources).begin(kit); kit.bus.gain.setTargetAtTime(1,t+.1,.6); kit.send.gain.setTargetAtTime(.8,t+.1,.6); playing = {id,kit};      // crossfade
}
setInterval(() => { if (state.sound && playing && audio.state === 'running' && !document.hidden) (SOUNDS[playing.id] ?? SOUNDS.sources).tick(playing.kit); },100);
document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.suspend() : state.sound && audio.resume(); });
function setSound(on){
  state.sound = on; if (on) { if (!audio) startAudio(); audio.resume(); playScene(chapterNow); } if (audio) master.gain.setTargetAtTime(on ? .8 : 0,audio.currentTime,.25);
  if (!on && playing) { const old = playing.kit; playing = null; setTimeout(() => { old.live.forEach(n => { try { n.stop(); } catch {} }); old.bus.disconnect(); old.send.disconnect(); },1500); }
  $('sound').textContent = 'Sound: '+(on?'on':'off'); for (const id of ['sound','mute']) $(id).setAttribute('aria-pressed',on); $('mute').setAttribute('aria-label',on?'Turn sound off':'Turn sound on'); $('mute').title = on?'Sound on':'Sound off';
}
$('sound').onclick = $('mute').onclick = () => setSound(!state.sound);
const bars = [...$('mute').children], wave = new Uint8Array(128);
(function meter(){ requestAnimationFrame(meter); if (!state.sound || !level) return; level.getByteFrequencyData(wave); bars.forEach((b,i) => b.style.transform = `scaleY(${.2+Math.min(.8,wave[1+i*3]/230)})`); })();     // the button's bars follow the real sound
function playNote(t){ if (state.sound && playing) playing.kit.ping(220*2**(t*.8),{d:.28,v:.16,type:'triangle',wet:.4}); }      // Record: hotter = higher pitch
function chime(){ if (state.sound && playing) [523.3,659.3,784,1046.5].forEach((f,i) => playing.kit.ping(f,{d:1.6,v:.14,wet:1,later:i*.12})); }
