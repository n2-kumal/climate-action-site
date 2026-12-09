'use strict';
// 10-city.js: The city in 2100 shader.

/* ========== 4g. THE CITY IN 2100 (WebGL shader): the air gets hotter and smokier with the path you choose ========== */
const CITY = `precision highp float; uniform vec2 res; uniform float t,s,land,dive; float hot;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,v=0.; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.; a*=.5; } return v/.97; }
const vec2 SUN=vec2(.34,.2);
vec3 sky(vec2 u){ float h=clamp((u.y+.02)*1.9,0.,1.); vec3 cool=mix(vec3(.88,.78,.66),vec3(.30,.38,.46),pow(h,.6)), burn=mix(vec3(.90,.34,.07),vec3(.12,.06,.05),pow(h,.75)); vec3 c=mix(cool,burn,hot);
  float d=length((u-SUN)*vec2(1.,1.05)); c+=mix(vec3(1.,.86,.64),vec3(1.,.36,.06),hot)*(exp(-d*5.)*.5+exp(-d*16.)*.5); c=mix(c,mix(vec3(1.,.97,.88),vec3(1.,.55,.16),hot),smoothstep(.052+.02*hot,.048+.02*hot,d));
  float cl=fbm(vec2(u.x*1.7+t*.012,u.y*5.5)), sm=fbm(vec2(u.x*2.2-t*.03,u.y*2.6-t*.02)); c=mix(c,mix(vec3(.95,.90,.84),vec3(.30,.12,.06),hot),smoothstep(.5,.85,cl)*.5*smoothstep(0.,.12,u.y)); c=mix(c,vec3(.16,.085,.06),smoothstep(.35,.75,sm)*hot*hot*.72); return c; }
vec3 scene(vec2 u){ vec3 c=sky(u), haze=mix(vec3(.80,.73,.65),vec3(.62,.24,.07),hot);
  for(int i=0;i<7;i++){ float f=float(i); vec2 b=vec2(-1.15+f*.37+.05*hash(vec2(f,1.)),.10+.05*hash(vec2(f,2.))), q=u-b; float clean=1.-smoothstep(.15,.6,hot), m=smoothstep(.0035,.0015,abs(q.x))*step(q.y,0.); for(int k=0;k<3;k++){ float a=t*.9+f*1.7+float(k)*2.0944; vec2 d=vec2(sin(a),cos(a)); float l=dot(q,d); m=max(m,smoothstep(.0045*(1.-l*8.)+.001,.0005,abs(q.x*d.y-q.y*d.x))*step(0.,l)*step(l,.088)); } c=mix(c,vec3(.97,.95,.92),m*clean*.9); }
  for(int L=0;L<4;L++){ float f=float(L), k=19.-f*3.4, x=u.x*k+f*37.+t*(.02+.03*f), id=floor(x), fx=fract(x); float h1=hash(vec2(id,f)), h2=hash(vec2(id,f+9.)); float mid=1.-smoothstep(.1,1.2,abs(u.x+.25-f*.12)); float top=.018+f*.012+h1*h1*(.15+.028*f)*(.45+.75*mid); float w=.06+.2*h2; float m=step(w*.4,fx)*step(fx,1.-w*.4)*step(u.y,top); m=max(m,step(abs(fx-.5),.26-.1*h2)*step(u.y,top+.028*step(.45,h2))); m=max(m,step(abs(fx-.5),.012)*step(u.y,top+.085*step(.72,h1)));
    float near=f/3.; vec3 body=mix(vec3(.17,.185,.20),vec3(.095,.05,.035),hot)*(1.2-.75*near)*(.85+.3*h2); body+=mix(vec3(.42,.32,.2),vec3(.6,.2,.03),hot)*smoothstep(.55,1.,fx)*.35*step(u.x,SUN.x); vec2 g=vec2(fx*9.,u.y*(150.-f*20.)), gi=floor(g); float lit=step(.62+.12*(1.-near),hash(gi+id*3.1+f*7.))*step(.22,fract(g.x))*step(.35,fract(g.y))*step(w*.4+.05,fx)*step(fx,.95-w*.4); body+=lit*mix(vec3(.95,.72,.42),vec3(.75,.36,.12),hot)*(.2+.5*near)*(1.-.45*hot);
    c=mix(c,mix(body,haze,(1.-near)*.6+.12+hot*.14),m); c=mix(c,haze,exp(-max(u.y,0.)*26.)*.20*(.6+.6*hot)); }
  return c; }
void main(){ hot=dive>.02 ? (gl_FragCoord.x/res.x<dive ? 1. : .03) : s; vec2 uv=(gl_FragCoord.xy-.5*res)/res.y; uv*=1.-.1*land; uv.y+=.10-land*.25; uv.x+=hot*.0035*sin(uv.y*95.+t*5.); vec3 col;
  if(uv.y>0.) col=scene(uv); else { float z=.12/(.02-uv.y); vec2 r=vec2(uv.x,-uv.y*.95); r.x+=(noise(vec2(uv.x*5.*z,z*9.-t*.7))-.5)*.05*(.15-uv.y*1.4); r.y+=(noise(vec2(uv.x*22.,z*26.+t*1.1))-.5)*.05*(.2-uv.y*1.8); col=scene(abs(r)*vec2(sign(r.x),1.))*mix(vec3(.62,.66,.70),vec3(.62,.46,.38),hot); col*=.9+.5*(noise(vec2(uv.x*10.*z,z*60.-t*1.6))-.5); col+=mix(vec3(1.,.85,.6),vec3(1.,.4,.08),hot)*exp(-abs(uv.x-SUN.x)*(7.+uv.y*6.))*smoothstep(.45,.8,noise(vec2(uv.x*26.,z*70.-t*2.)))*.35; col=mix(col,vec3(.03,.032,.035),smoothstep(-.1,-.62,uv.y)*.75); }
  for(int i=0;i<30;i++){ float f=float(i),h=hash(vec2(f,2.)); vec2 e=vec2(fract(hash(vec2(f,5.))+t*.015*(h+.3))*2.6-1.3,fract(hash(vec2(f,8.))+t*.04*(.4+h))*1.2-.5); col+=vec3(1.,.4,.08)*smoothstep(.0045,0.,length(uv-e))*smoothstep(.55,.95,hot)*(.5+.5*sin(t*4.+f*7.)); }
  float left=dive>.02 ? 0. : smoothstep(.15,-.95,uv.x/(res.x/res.y)*2.); col*=mix(dive>.02 ? 1.12 : 1.5,1.12,hot); col*=1.-.36*left; col*=1.-.25*dot(uv,uv); gl_FragColor=vec4(pow(col/(1.+.1*col),vec3(.9)),1.); }`;
