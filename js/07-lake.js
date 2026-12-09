'use strict';
// 07-lake.js: The frozen lake, drawn by the graphics card (GLSL shader).

/* ========== 4b. THE FROZEN LAKE (WebGL shader: the graphics card works out every pixel) ========== */
const LAKE = `precision highp float; uniform vec2 res; uniform float t,s,land,dive;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,v=0.; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+17.; a*=.5; } return v/.94; }
// distance to the nearest crack: cracks are the edges between random cells
float crack(vec2 p){ p+=.45*vec2(noise(p*1.4),noise(p*1.4+9.))+.08*vec2(noise(p*7.),noise(p*7.+5.)); vec2 c=floor(p),f=fract(p); float a=9.,b=9.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); float d=length(g+vec2(hash(c+g),hash(c+g+31.7))-f); if(d<a){b=a;a=d;} else if(d<b) b=d; } return b-a; }
const vec3 SUN=vec3(.157,.062,.986);
vec3 sky(vec3 d){ float h=max(d.y,0.), a=max(dot(d,SUN),0.);
  vec3 c=mix(vec3(.93,.50,.24),vec3(.50,.46,.45),smoothstep(0.,.2,h)); c=mix(c,vec3(.17,.18,.20),smoothstep(.12,.6,h));
  c+=vec3(1.,.42,.10)*pow(a,10.)*.55+vec3(1.,.62,.28)*pow(a,90.)*.7;
  float cl=smoothstep(.48,.8,fbm(vec2(d.x*2.2,h*9.)/(h+.35)+vec2(t*.006,3.))); c=mix(c,mix(vec3(.28,.26,.26),vec3(1.,.55,.28),pow(a,5.)),cl*.6*smoothstep(.02,.1,h));
  c+=vec3(1.6,1.15,.7)*smoothstep(.9988,.9993,a);
  float q=atan(d.x,d.z); for(int i=0;i<2;i++){ float f=float(i), m=(.075-f*.035)*(.35+1.1*fbm(vec2(q*(5.+f*6.)+f*20.,2.)))+.02*fbm(vec2(q*40.,f)); c=mix(c,mix(vec3(.30,.26,.25),vec3(.13,.12,.125),f)+vec3(.45,.17,.04)*pow(a,8.)*(1.-f*.5),smoothstep(.002,-.002,d.y-m)); }
  return c; }
// floating CO2: one grey carbon between two orange oxygens
float ball(vec3 o,vec3 d,vec3 c,float r){ vec3 q=o-c; float b=dot(q,d),k=b*b-dot(q,q)+r*r; if(k<0.) return -1.; return -b-sqrt(k); }
float hit(vec3 o,vec3 d,float camZ,out vec3 n,out float kind){ float best=1e5; n=vec3(0); kind=0.;
  for(int i=0;i<9;i++){ float f=float(i), h=hash(vec2(f,3.7)), h2=hash(vec2(f,9.1)); float z=mod(f*1.25+h-camZ*.9,10.5)+.9, grow=smoothstep(.9,2.,z)*smoothstep(11.4,9.,z);
    vec3 c=vec3((mod(f*.618,1.)-.5)*(2.2+z*1.05),.75+h2*1.15+.12*sin(t*.6+f*2.),camZ+z); float g=t*(.25+h*.3)+f*2.; vec3 ax=normalize(vec3(cos(g),.55*sin(g*.7+f),sin(g)));
    for(int k=-1;k<=1;k++){ float r=(k==0?.15:.125)*grow; vec3 p=c+ax*float(k)*.235*grow; float q=ball(o,d,p,r); if(q>0.&&q<best){ best=q; n=normalize(o+d*q-p); kind=k==0?1.:2.; } } }
  return best; }
vec3 shade(vec3 d,vec3 n,float kind){ vec3 base=kind<1.5?vec3(.23,.235,.24):vec3(.86,.36,.10); float fr=pow(1.-max(dot(-d,n),0.),3.); vec3 r=reflect(d,n); r.y=abs(r.y);
  return base*(.30+.45*max(n.y*.5+.5,0.)+.9*max(dot(n,SUN),0.)+.5*max(dot(n,normalize(vec3(-.5,.6,-.7))),0.))+sky(r)*(.06+.7*fr)+pow(max(dot(reflect(d,n),normalize(vec3(-.5,.6,-.7))),0.),40.)*.5; }
void main(){ vec2 uv=(gl_FragCoord.xy-.5*res)/res.y; vec3 o=vec3(0.,(1.05-.25*s)*(1.-.94*dive*dive)+land*land*7.,s*8.+t*.04-land*5.+dive*1.5), d=normalize(vec3(uv.x,uv.y-.17-land*.55-dive*1.3,1.05)), n; float kind; vec3 col;
  if(d.y>-.0015) col=sky(d);
  else { float far=-o.y/d.y; vec2 p=o.xz+d.xz*far; float near=exp(-far*.07);
    vec3 N=normalize(vec3((fbm(p*2.5)-.5)*.09*near,1.,(fbm(p*2.5+40.)-.5)*.09*near)), R=reflect(d,N); R.y=abs(R.y); vec3 rs=sky(R);
    vec3 m; float mk, mh=hit(vec3(o.x,0.,o.z)+vec3(d.x,0.,d.z)*far,R,o.z,m,mk); if(mh<30.) rs=mix(rs,shade(R,m,mk),.75);
    vec3 in_=refract(d,N,.763); vec2 slant=in_.xz/max(.25,-in_.y);
    float deep=0.; for(int i=0;i<6;i++){ float f=float(i); deep+=smoothstep(.05+.012*f,0.,crack((p+slant*f*.075)*.62))*(1.-f/6.5); }        // look down through the thickness of the ice
    float fine=smoothstep(.045,0.,crack(p*2.1+7.))*.55+smoothstep(.04,0.,crack(p*5.3))*.2*near;
    float snow=smoothstep(.52,.78,fbm(p*.55+3.)), frost=fbm(p*9.);
    col=mix(vec3(.075,.085,.095),vec3(.27,.30,.32),fbm(p*.8))*(.8+.4*frost);
    col+=vec3(.80,.84,.87)*(deep*.16+fine*.42)*near; col+=smoothstep(.93,.97,noise(p*13.))*.22*near;
    col=mix(col,vec3(.74,.73,.73)*(.75+.35*frost)+vec3(.16,.06,0.),snow*.55);
    float e=crack(p*.42+2.), gap=.02+s*s*.26, water=smoothstep(gap,gap-.025,e)*smoothstep(.25,.6,s);                                           // scrolling opens the ice
    col=mix(col,vec3(.88,.87,.86),smoothstep(gap+.05,gap,e)*smoothstep(.25,.6,s)*(1.-water)*.8); col=mix(col,vec3(.018,.024,.03),water);
    float F=.05+.95*pow(1.-max(dot(-d,N),0.),5.); col=mix(col,rs,clamp(F*(1.-snow*.6)+water*.12,0.,1.)*.92);
    vec3 fog=sky(normalize(vec3(d.x,.012,d.z))); col=mix(col,fog,(1.-exp(-far*.022))*.75); }
  float q=hit(o,d,o.z,n,kind); if(q<40.) col=mix(shade(d,n,kind),vec3(.8,.45,.25),1.-exp(-q*.035));
  col=mix(col,vec3(.02,.024,.028),smoothstep(.55,1.,dive)); col*=1.-.32*dot(uv,uv); col=col/(1.+.22*col); gl_FragColor=vec4(col,1.); }`;
const drawLake = time => lakeScene(time);
