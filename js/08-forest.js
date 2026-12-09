'use strict';
// 08-forest.js: The forest shader.

/* ========== 4c. THE FOREST (WebGL shader): rows of trees rush past; fire spreads, then it grows back ========== */
const FOREST = `precision highp float; uniform vec2 res; uniform float t,s,land,dive;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,v=0.; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+17.; a*=.5; } return v/.94; }
float fire; 
vec3 air(vec2 u){ float a=length((u-vec2(.1,.16))*vec2(.8,1.15)); vec3 c=mix(vec3(.96,.80,.62),vec3(.50,.50,.49),smoothstep(0.,.55,a)); c=mix(c,vec3(.23,.245,.25),smoothstep(.25,1.1,a));
  vec3 b=mix(vec3(1.,.50,.14),vec3(.50,.17,.05),smoothstep(0.,.6,a)); b=mix(b,vec3(.10,.07,.06),smoothstep(.3,1.15,a)); return mix(c,b,fire); }
void main(){ vec2 uv=(gl_FragCoord.xy-.5*res)/res.y; uv.y+=land*.75-dive*.25; fire=smoothstep(.32,.52,s)*(1.-smoothstep(.70,.88,s));
  float cam=s*34.+t*.22+dive*9.-land*5., eye=1.5+.05*sin(cam*1.9)+land*3.5, hz=-.08; uv.x+=.018*sin(cam*.35); vec2 q=uv-vec2(0.,hz);
  vec2 sun=vec2(.1,.16), sd=uv-sun; float ang=atan(sd.y,sd.x), rays=.6+.4*noise(vec2(ang*9.,t*.12))*noise(vec2(ang*23.,t*.2+4.))*2.; vec3 fog=air(uv), col=fog;
  col+=mix(vec3(1.,.82,.6),vec3(1.,.5,.15),fire)*exp(-length(sd)*7.)*.6;
  if(q.y<0.){ float z=eye/-q.y; vec2 p=vec2(q.x*z,z+cam); float g=fbm(p*1.3)*.6+fbm(p*6.)*.4; float path=smoothstep(1.3,.5,abs(p.x+.35*sin(p.y*.35)));
    vec3 gr=mix(vec3(.085,.09,.08),vec3(.26,.25,.22),g); gr=mix(gr,vec3(.42,.36,.30)*(.5+g),path*.55); gr=mix(gr,vec3(.05,.04,.035)+vec3(1.,.28,.03)*smoothstep(.60,.78,fbm(p*2.2+t*.25))*1.1,fire*.85);
    col=mix(gr+vec3(.9,.45,.15)*exp(-abs(p.x-z*.1)*.7)*.10,fog,1.-exp(-max(z-.5,0.)*.075)); }
  const float GAP=1.45; float base=floor(cam/GAP), fr=fract(cam/GAP);
  for(int i=17;i>=0;i--){ float f=float(i), z=(f+1.-fr)*GAP; if(z<.35) continue; float id=base+f; vec2 w=vec2(q.x*z+.35*sin((z+cam)*.35)*.0,q.y*z+eye); float px=1.6*z/res.y, cell=2.3, side=hash(vec2(id,1.))*cell; float ci=floor((w.x+side)/cell);
    float best=0.; vec3 tc=vec3(0.);
    for(int k=-1;k<=1;k++){ float c=ci+float(k), h1=hash(vec2(c,id)), h2=hash(vec2(c+7.3,id)), h3=hash(vec2(c+3.1,id+5.)); float cx=(c+.5+(h1-.5)*.6)*cell-side; if(abs(cx)<1.25||h3<.14) continue;
      float H=4.8+h2*5.5, y=w.y, yy=y/H; if(y<-.1||yy>1.) continue; float sway=.05*yy*yy*sin(t*.9+c*2.+id), x=w.x-cx-sway*H*.3;
      float trunk=(.17+.05*h1)*(1.-yy*.82)+.012*noise(vec2(x*9.,y*7.)), m=smoothstep(px,-px,abs(x)-trunk), bark=.5+.8*noise(vec2(x*34.,y*3.+c));
      // branches: tiers of drooping needles. Fire strips them; they return as it recovers
      float tiers=7.+floor(h1*5.), v=yy*tiers+abs(x)*.75, tier=fract(v), leafy=1.-fire*smoothstep(.1,.5,fire+(h3-.5)*.5); leafy=clamp(leafy,0.,1.);
      float wide=(1.-yy)*(1.15+h2*.35)*(1.02-.62*tier)+.05, rough=(noise(vec2(x*13.+c,y*13.))-.5)*.32+(noise(vec2(x*37.,y*37.+c))-.5)*.14; float nd=smoothstep(px*1.5,-px*1.5,abs(x)-wide-rough)*smoothstep(.16,.24,yy)*leafy; nd*=step(.22,noise(vec2(x*22.+id,y*22.))+.35*(1.-tier));
      float tw=smoothstep(px,-px,abs(fract(yy*tiers*1.4+abs(x)*.5)-.5)/tiers*H*.6-.012)*step(abs(x),(1.-yy)*.75*noise(vec2(floor(yy*tiers*1.4),c+step(0.,x)*9.)))*step(.2,yy)*(1.-leafy);
      float rim=smoothstep(-.1,1.,(x*-sign(cx-.1*z))/(wide+.01)), a=max(m,max(nd,tw)); if(a<=best) continue; best=a;
      vec3 needle=mix(vec3(.045,.06,.05),vec3(.19,.21,.17),noise(vec2(x*9.,y*9.))*(1.-tier*.6))+vec3(.55,.30,.12)*rim*.30*(1.-tier);
      vec3 wood=vec3(.16,.135,.115)*bark+vec3(.75,.38,.14)*smoothstep(.2,1.,-x*sign(cx)/trunk)*.45; wood=mix(wood,vec3(.035,.028,.025)*bark+vec3(1.,.30,.03)*smoothstep(.62,.85,noise(vec2(x*12.,y*2.5-t*.7+c)))*smoothstep(.5,0.,yy)*1.4,fire); tc=nd>m?needle:wood; }
    vec3 layer=mix(tc,fog,1.-exp(-z*.088)); col=mix(col,layer,best*smoothstep(.35,1.1,z));
    float mist=smoothstep(.35,.9,fbm(vec2(w.x*.22+t*.07+id,w.y*.55)))*exp(-max(w.y,0.)*.42)*.16; col=mix(col,fog*1.06,mist*smoothstep(1.,4.,z)); }
  col+=mix(vec3(.9,.72,.5),vec3(1.,.42,.1),fire)*exp(-length(sd)*2.1)*rays*.26;
  for(int i=0;i<34;i++){ float f=float(i), h=hash(vec2(f,2.)), d=.5+h*1.2; vec2 e=vec2(fract(hash(vec2(f,5.))+.05*sin(t*.8+f)+t*.012)*2.4-1.2, fract(hash(vec2(f,8.))+t*(.02+.09*fire)*(.5+h))*1.3-.65); float r=length(gl_FragCoord.xy/res.y-.5*res/res.y-e); col+=mix(vec3(.9,.8,.65)*.35,vec3(1.,.42,.08)*1.5,fire)*smoothstep(.0055*d,0.,r)*(.5+.5*sin(t*3.+f*9.)); }
  col=mix(col,vec3(.035,.032,.03),smoothstep(.45,1.,dive)); vec2 c2=gl_FragCoord.xy/res-.5; col*=1.-.55*dot(c2,c2)*1.6; col=col/(1.+.18*col); gl_FragColor=vec4(col,1.); }`;
