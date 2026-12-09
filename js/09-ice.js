'use strict';
// 09-ice.js: The melting icebergs shader. Reuses the lake sky.

/* ========== 4e. MELTING ICEBERGS: shares the lake's sky, sun and CO2 code ========== */
const MELT = LAKE.slice(0,LAKE.indexOf('void main')).replace('uniform float t,s,land,dive;','uniform float t,s,land,dive; float melt; float kindOf;') + `
float path(float z){ return sin(z*.13)*1.7+sin(z*.05)*1.2; }                                   // the winding route the camera follows
float berg(vec3 p,float h){ float a=h*6.28,c=cos(a),n=sin(a); p.xz=mat2(c,-n,n,c)*p.xz; float k=(1.75+h*1.5)*mix(1.,.5,smoothstep(0.,1.,melt*1.25-h*.25)); p/=k; p.y-=.12;
  float d=max(abs(p.x)*.86+p.y*.45-1., abs(p.z)*.8+p.y*.48-1.); d=max(d,dot(p,vec3(.62,.66,.42))-.92); d=max(d,dot(p,vec3(-.55,.70,.45))-1.02); d=max(d,dot(p,vec3(.2,.80,-.56))-.98-h*.3); d=max(d,dot(p,vec3(-.35,.45,-.82))-.95); return max(d,-p.y-.7)*k; }
float map(vec3 p){ float ci=floor(p.z/6.5),best=1e3; kindOf=0.;
  for(int k=-1;k<=1;k++) for(int j=0;j<2;j++){ float c=ci+float(k), sd=j==0?-1.:1., h=hash(vec2(c+.5,sd+3.)); vec3 q=p-vec3(path(c*6.5+3.2)+sd*(3.5+h*2.3),-.1-.35*melt,c*6.5+3.2+(h-.5)*2.4); float far=length(q)-5.2; best=min(best,far>1.5?far:berg(q,h)); }
  if(best<.9) best+=(fbm(p.xy*1.1+p.z*.7)-.5)*.46+(noise(p.zy*4.+p.x*3.)-.5)*.07;
  float pz=floor(p.z/13.)*13.+6.5, r=max(length(p.xz-vec2(path(pz)+1.55,pz))-.085,p.y-1.75+melt*.85); if(r<best){ best=r; kindOf=1.; }        // tide poles sink as the water rises
  return best*.72; }
float march(vec3 o,vec3 d,int n){ float q=.15; for(int i=0;i<70;i++){ if(i>=n) break; vec3 p=o+d*q; float h=map(p); if(h<.003*q+.002) return q; q+=h; if(q>44.||p.y<-.4||p.y>7.&&d.y>0.) break; } return -1.; }
vec3 ice(vec3 p,vec3 d,vec3 o){ map(p); float kd=kindOf; vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 e; if(i==0) e=vec3(1.,-1.,-1.); else if(i==1) e=vec3(-1.,-1.,1.); else if(i==2) e=vec3(-1.,1.,-1.); else e=vec3(1.,1.,1.); n+=e*map(p+e*.016); } n=normalize(n); float fr=pow(1.-max(dot(-d,n),0.),3.); vec3 R=reflect(d,n); R.y=abs(R.y);
  if(kd>.5) return mix(vec3(.92,.90,.86),vec3(.88,.34,.06),step(.5,fract((p.y+melt*.85)*2.6)))*(.45+.5*max(n.y,0.)+.5*max(dot(n,normalize(vec3(-.5,.6,-.7))),0.));
  float bands=.5+.5*sin(p.y*13.+fbm(p.xz*1.3)*9.), crk=smoothstep(.07,0.,crack(vec2(p.x+p.z,p.y*1.25)*1.15)), up=max(n.y,0.);
  vec3 c=mix(vec3(.30,.36,.40),vec3(.80,.83,.85),.35+.4*up+.18*bands); c=mix(c,vec3(.12,.19,.23),crk*.55); float back=pow(max(dot(d,SUN),0.),2.);
  c*=.42+.42*up+.42*max(dot(n,normalize(vec3(-.5,.5,-.7))),0.)+.75*max(dot(n,SUN),0.); c+=vec3(1.,.46,.14)*(fr*.55+.16)*back+vec3(.9,.45,.2)*max(dot(n,normalize(vec3(SUN.x,.1,SUN.z))),0.)*.35;
  float run=smoothstep(.60,.82,noise(vec2((p.x+p.z)*9.,p.y*1.3+t*1.6)))*(1.-up)*melt; c+=vec3(.85,.75,.68)*run*.42;                                                   // meltwater running down
  c+=sky(R)*fr*(.18+.45*melt); c=mix(vec3(.09,.15,.18),c,smoothstep(-.02,.22,p.y)); return c; }
void main(){ melt=smoothstep(.08,.95,s); vec2 uv=(gl_FragCoord.xy-.5*res)/res.y; float z0=s*54.+t*.12-land*7.+dive*3., yaw=(path(z0+3.)-path(z0))/3.; float ro=-yaw*.16; uv=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*uv;
  vec3 o=vec3(path(z0),mix(1.15+.06*sin(t*.8),.06,dive*dive)+land*land*8.,z0), d=normalize(vec3(uv.x+yaw*.75,uv.y-.03-land*.5-dive*.55,1.)), n; float kind; vec3 col=sky(d); float fog=1e3, q=march(o,d,70), tw=d.y<-.001?-o.y/d.y:1e5;
  if(q>0.&&q<tw){ col=ice(o+d*q,d,o); fog=q; }
  else if(tw<70.){ vec3 p=o+d*tw; float near=exp(-tw*.06); vec2 w=p.xz*1.7; vec3 N=normalize(vec3((noise(w+t*.5)-.5+(noise(w*3.1-t*.8)-.5)*.5)*.20*near,1.,(noise(w+40.-t*.4)-.5+(noise(w*2.7+t*.7)-.5)*.5)*.20*near)), R=reflect(d,N); R.y=abs(R.y)+.01;
    vec3 rs=sky(normalize(R)); float rq=tw<26.?march(p+vec3(0.,.03,0.),normalize(R),30):-1.; if(rq>0.) rs=mix(vec3(.36,.35,.35)*(.6+.7*fbm((p+R*rq).xy*2.)),rs,.22);
    float F=.06+.94*pow(1.-max(dot(-d,N),0.),4.); col=mix(vec3(.020,.032,.038),rs,F);
    vec2 fp=p.xz*.95; float e=crack(fp), plate=step(.36+melt*.28,noise(floor(fp*.5)*7.3+fbm(fp*.4)*3.)), fl=smoothstep(.10+melt*.16,.16+melt*.16,e)*plate*smoothstep(.7,1.6,abs(p.x-path(p.z))+noise(fp)*.8); vec3 fc=mix(vec3(.58,.60,.62),vec3(.90,.89,.88),fbm(p.xz*3.))*(.62+.3*max(0.,1.-tw*.02))+vec3(.55,.24,.07)*pow(max(dot(d,SUN),0.),4.); col=mix(col,fc,fl*.94); col+=vec3(.5)*smoothstep(.035,0.,abs(e-.13-melt*.16))*plate*near*.35*(1.-fl); fog=tw; }
  col=mix(col,sky(normalize(vec3(d.x,max(d.y,.02),d.z))),(1.-exp(-fog*.028))*step(fog,900.)*.85);
  float m=hit(o-vec3(path(z0),0.,0.),d,o.z,n,kind); if(m<40.&&m<fog) col=mix(shade(d,n,kind),vec3(.8,.45,.25),1.-exp(-m*.03));
  for(int i=0;i<26;i++){ float f=float(i), h=hash(vec2(f,4.)); vec2 g=vec2(fract(hash(vec2(f,1.))+t*.01*(h-.5)-s*.6*(h-.5))*2.6-1.3,.6-fract(hash(vec2(f,7.))+t*(.03+.04*h))*1.2); col+=vec3(.9,.85,.8)*smoothstep(.004+.004*h,0.,length(uv-g))*.5; }
  col=mix(col,vec3(.018,.022,.026),smoothstep(.5,1.,dive)); col*=1.-.32*dot(uv,uv); col=col/(1.+.22*col); gl_FragColor=vec4(col,1.); }`;
