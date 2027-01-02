import { SHAPE, TILE_IMAGES, TILE_WASH, type Scene } from "./scenes";

/* One instanced draw call. Every tile works out its position in two scenes
   (from and to) in the vertex shader, then travels between them. */

const VERT = `#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec2 aT1;
layout(location=3) in vec2 aT2;

uniform ivec2 uGrid;
uniform ivec2 uRing;
uniform vec2 uT1Size, uT2Size;
uniform mat4 uProj;
uniform float uCam, uTime, uMix, uForce, uSpread, uBreak, uBreakSize;
uniform mat4 uLight;
uniform bool uDepthPass;
uniform vec2 uMouse;
uniform vec3 uShock; // x, y, age
uniform int uShapeA, uShapeB;
uniform float uLayerA, uLayerB, uAspA, uAspB;
uniform vec3 uPosA, uPosB;
uniform vec2 uRotA, uRotB;

out vec2 vUv;
flat out float vLayer;
out vec4 vTint;
out vec3 vNor;
out float vFlat;
out vec3 vLightPos;

const float PI = 3.14159265, TAU = 6.2831853, LAYERS = ${TILE_IMAGES.length}.;
const vec3 WASH[${TILE_IMAGES.length}] = vec3[](${TILE_WASH.map((c) => `vec3(${c.map((v) => v.toFixed(3))})`)});
// A negative tint strength multiplies the screenshot instead of covering it.
vec4 wash(float layer){ return vec4(WASH[int(layer)], -1.); }

struct Tile { vec3 p; mat3 r; vec3 s; vec2 uv; vec2 uvs; float layer; vec4 tint; float flatness; };

vec4 hash4(float n){ return fract(sin(vec4(n, n+17.3, n+41.7, n+73.1)) * vec4(43758.5453, 22578.1459, 19642.3490, 31415.927)); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotAxis(vec3 k, float a){
  float c=cos(a), s=sin(a), t=1.-c;
  return mat3(t*k.x*k.x+c, t*k.x*k.y+s*k.z, t*k.x*k.z-s*k.y,
              t*k.x*k.y-s*k.z, t*k.y*k.y+c, t*k.y*k.z+s*k.x,
              t*k.x*k.z+s*k.y, t*k.y*k.z-s*k.x, t*k.z*k.z+c);
}
float sq(float x){ return x*x; }
float wob(vec2 p){ return .5+.25*sin(p.x*3.1+p.y*1.7)+.25*sin(p.x*1.3-p.y*4.1+1.7); }

vec3 knot(float a){
  return vec3(.52*sin(3.*a+.5)+.27*sin(7.*a+1.), .48*cos(4.*a)+.28*sin(5.*a+1.3), .38*sin(5.*a+.7)+.24*cos(8.*a));
}

Tile build(int shape, float layer, float asp, int id, vec4 h){
  Tile t;
  int cols=uGrid.x, rows=uGrid.y, N=cols*rows;
  ivec2 c=ivec2(id%cols, id/cols);
  vec2 g=vec2(uGrid);
  vec2 q=(vec2(c)+.5)/g;
  t.r=mat3(1.); t.tint=vec4(0); t.flatness=0.; t.layer=layer;
  t.uv=vec2(c)/g; t.uvs=1./g; t.p=vec3(0); t.s=vec3(0);

  if(shape==0){
    t.p=vec3(q.x-.5, (.5-q.y)/asp, 0.);
    t.s=vec3(1./g.x, 1./g.y/asp, .022);
    t.flatness=1.;
  } else if(shape==1){
    int a=id%uRing.x, b=id/uRing.x;
    float u=(float(a)+.5*float(b%2)+.5)/float(uRing.x);
    float v=(float(b)+.5)/float(uRing.y);
    float th=u*TAU+uTime*.07;
    float ph=v*TAU+uTime*.22+th;
    float r=.235*(1.+.07*sin(th*3.+uTime*.9));
    float R=.60, Rr=R+r*cos(ph);
    vec3 n=vec3(cos(th)*cos(ph), sin(th)*cos(ph), sin(ph));
    vec3 tu=vec3(-sin(th), cos(th), 0.);
    vec3 tv=cross(n,tu);
    t.p=vec3(cos(th)*Rr, sin(th)*Rr, r*sin(ph));
    t.r=mat3(tu,tv,n);
    t.s=vec3(TAU*Rr/float(uRing.x)*.93, TAU*r/float(uRing.y)*.93, .03);
    float seg=u*LAYERS; t.layer=mod(floor(seg),LAYERS); t.tint=wash(t.layer);
    t.uv=vec2(fract(seg), fract(v*2.)); t.uvs=vec2(LAYERS/float(uRing.x), 2./float(uRing.y));
  } else if(shape==2){
    vec2 f=(q-.5)*vec2(1.5,1.15);
    float furrow=.5+.5*cos(float(c.y)*PI*.5);
    float y=wob(q*4.+vec2(uTime*.10,0.));
    y=mix(y, wob(q*9.-uTime*.06), .35);
    float ht=.03+pow(y,2.2)*.42*(.55+.45*furrow);
    t.p=vec3(f.x, ht*.5-.14, f.y);
    t.s=vec3(1.5/g.x*.84, ht, 1.15/g.y*.84);
    vec3 col=mix(vec3(.05,.25,.13), vec3(.30,.62,.20), smoothstep(.15,.5,y));
    col=mix(col, vec3(.98,.80,.22), smoothstep(.55,.82,y));
    float sweep=fract(uTime*.11)*1.5-.25;
    float band=smoothstep(.035,.0,abs(q.x-sweep));
    col=mix(col, vec3(1.), band*.9);
    t.p.y+=band*.05;
    t.tint=vec4(col,1.);
  } else if(shape==3){
    int per=120, sheets=N/per;
    int k=id/per, l=id%per;
    ivec2 e=ivec2(l%10, l/10);
    float u=fract(float(k)/float(sheets)+uTime*.022);
    float a=u*TAU;
    float lane=float(k%2)*2.-1.;
    vec3 base=vec3(mix(-1.1,1.1,u), lane*.20+.07*sin(a+lane), .22*cos(a+lane*.8));
    mat3 R=rotY(-.95+.22*sin(a+lane))*rotX(-.06);
    vec2 o=(vec2(e)-vec2(4.5,5.5))*vec2(.0235,-.0262);
    t.p=base+R*vec3(o, .01*sin(float(e.x)*.6+uTime*2.+float(k)));
    t.r=R;
    float life=smoothstep(0.,.06,u)*smoothstep(1.,.94,u);
    t.s=vec3(.0235,.0262,.006)*life;
    vec3 col=vec3(.97,.98,.96);
    bool line=(e.y==3&&e.x>2&&e.x<7)||(e.y==5&&e.x>0&&e.x<9)||(e.y==6&&e.x>1&&e.x<8);
    if(line) col=vec3(.42,.52,.66);
    // the seal appears halfway along: that is the automated step
    float stamped=step(.45,u);
    if(e.y>=8&&e.y<=9&&e.x>=6&&e.x<=7) col=mix(col, vec3(.04,.86,.50), stamped);
    if(e.y==0||e.y==11||e.x==0||e.x==9) col=mix(col, vec3(.04,.86,.50), stamped);
    t.tint=vec4(col,1.);
  } else if(shape==4){
    int lanes=96; int k=id%lanes, j=id/lanes; int per=N/lanes;
    float u=fract((float(j)+h.x*.0)/float(per)+uTime*.035);
    float chaos=1.-smoothstep(.34,.56,u);
    vec2 lane=(vec2(float(k%12), float(k/12))-vec2(5.5,3.5));
    vec3 tidy=vec3(0., lane.x*.058, lane.y*.058);
    vec3 mess=(h.yzw-.5)*vec3(.5,.80,.9)+.09*sin(uTime*(.5+h.x)+h.yzw*TAU);
    float pinch=1.-.45*exp(-sq((u-.5)*9.));
    t.p=vec3(mix(-1.3,1.3,u),0.,0.)+mix(tidy,mess,chaos)*vec3(1.,pinch,pinch);
    t.r=rotAxis(normalize(h.xyz-.5), chaos*(h.w*6.+uTime*(.4+h.x)));
    float life=smoothstep(0.,.05,u)*smoothstep(1.,.95,u);
    t.s=vec3(.040)*life*mix(1.,.75+h.x*.7,chaos);
    t.layer=floor(h.w*LAYERS); t.uv=h.xy*.9; t.uvs=vec2(.05);
    vec3 lit=mix(vec3(.10,.85,.50), vec3(.96,.99,.95), step(.5,fract(float(k/12)*.5)));
    t.tint=vec4(lit, 1.-smoothstep(.1,.6,chaos));
  } else if(shape==5){
    // three screens, each a step in front of the last
    int per=N/3, k=id/per, j=id%per, gx=int(sqrt(float(per)*1.6)), gy=per/gx;
    vec2 cell=vec2(gx,gy), e=vec2(j%gx, j/gx), lq=(e+.5)/cell;
    float w=.98, hh=.61, o=float(k)-1.;
    t.p=vec3(o*.44+(lq.x-.5)*w, -o*.31+(.5-lq.y)*hh, o*.16);
    t.s=vec3(w/cell.x, hh/cell.y, .02)*((k<3&&j<gx*gy)?1.:0.);
    t.layer=float(min(k,2));
    t.uv=e/cell; t.uvs=1./cell;
    t.flatness=.85;
  } else if(shape>=6&&shape<8){
    vec2 T=shape==6?aT1:aT2, S=shape==6?uT1Size:uT2Size;
    float z=(float(id%5)-2.)*S.x*.95;
    t.p=vec3(T, z);
    t.s=vec3(S*.92, S.x*.92);
    t.layer=mod(floor((T.x+.5)*4.)+6.,LAYERS);
    t.uv=vec2(fract((T.x+.5)*4.), clamp(.5-T.y*1.6,0.,.95)); t.uvs=S*vec2(4.,1.6);
    t.tint=wash(t.layer);
    if(shape==6) t.tint=vec4(mix(vec3(1.,.97,.93),vec3(.98,.80,.30),step(.94,h.x)),1.);
  } else if(shape==9){
    int along=N/12, k=id/12;
    float a=(float(k)+.5)/float(along)*TAU+uTime*.05;
    vec3 c0=knot(a), tn=normalize(knot(a+.01)-c0);
    vec3 sd=normalize(cross(tn,vec3(.31,.87,.39))), up=cross(sd,tn);
    float w=float(id%12)/12.*TAU+a*9.;
    vec3 n=cos(w)*sd+sin(w)*up;
    float rad=.062+.012*sin(a*23.);
    t.p=c0*.86+n*rad;
    t.r=mat3(tn,cross(n,tn),n);
    t.s=vec3(19./float(along),.034,.026)*(.75+.5*h.x);
    t.layer=floor(h.w*LAYERS); t.tint=wash(t.layer); t.uv=h.xy*.9; t.uvs=vec2(.05);
  } else if(shape==10){
    // five steps, with messages travelling between them
    ivec2 e=N>4000?ivec2(36,26):ivec2(24,18);
    int per=e.x*e.y, k=id/per;
    vec2 at[5]=vec2[5](vec2(-.84,0.),vec2(-.28,0.),vec2(.28,.29),vec2(.28,-.29),vec2(.84,0.));
    if(k<5){
      ivec2 l=ivec2((id%per)%e.x,(id%per)/e.x);
      vec2 w=(vec2(l)+.5)/vec2(e)-.5, box=vec2(.36,.26);
      float corner=length(max(abs(w*box)-box*.5+.05,0.));
      float beat=exp(-sq((fract(uTime*.22-at[k].x*.42)-.5)*7.));
      t.p=vec3(at[k]+w*box*vec2(1.,-1.), .03*beat);
      t.s=corner>.05?vec3(0.):vec3(box/vec2(e),.05);
      vec3 col=vec3(.95,.99,.96);
      vec3 mark=k==0||k==4?vec3(.10,.80,.40):(k==1?vec3(1.,.42,.36):vec3(.38,.50,.98));
      if(length(w*box+vec2(.085,0.))<.055) col=mark;
      if(w.x>.0&&w.x<.36&&abs(abs(w.y)-.11)<.045) col=vec3(.62,.72,.67);
      t.tint=vec4(mix(col,mark,beat*.28),1.);
    } else {
      int j=id-per*5, m=j%5;
      vec2 a=at[m==0?0:(m<3?1:m-1)], b=at[m==0?1:(m<3?m+1:4)];
      float u=fract(h.x+uTime*.16), y=smoothstep(0.,1.,u);
      t.p=vec3(mix(a.x+.18,b.x-.18,u), mix(a.y,b.y,y), 0.)+(h.yzw-.5)*vec3(0.,.022,.022);
      t.r=rotAxis(normalize(h.yzx-.5),uTime*(.5+h.w));
      t.s=vec3(.020)*(.7+.6*h.w)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);
      t.tint=vec4(.16,.86,.45,1.);
    }
  } else if(shape==11){
    // messages pile up, a robot deals with them, each comes out ticked off
    bool big=N>4000;
    ivec2 e=big?ivec2(24,10):ivec2(15,6), f=ivec2(22,18);
    int per=e.x*e.y, face=f.x*f.y, k=id/per, j=id-per*6;
    vec2 at[6]=vec2[6](vec2(-.68,.50),vec2(-.72,-.01),vec2(-.66,-.51),vec2(.68,.50),vec2(.72,0.),vec2(.68,-.50));
    if(k<6){
      ivec2 l=ivec2((id%per)%e.x,(id%per)/e.x);
      vec2 box=vec2(.58,.2417), w=(vec2(l)+.5)/vec2(e);
      bool todo=k<3;
      float lean=todo?vec3(.24,-.17,.15)[k]+.05*sin(uTime*.9+float(k)*2.):0.;
      float done=exp(-sq((fract(uTime*.22-float(k)*.31)-.5)*7.));
      mat2 turn=mat2(cos(lean),sin(lean),-sin(lean),cos(lean));
      t.p=vec3(at[k]+turn*((w-.5)*box*vec2(1.,-1.)), todo?.10+.06*sin(uTime*.8+float(k)*1.7):.08+.09*done);
      t.r=rotAxis(vec3(0.,0.,1.),lean);
      t.s=vec3(box/vec2(e),.06);
      t.layer=LAYERS;
      t.uv=(vec2(k/3,k%3)+vec2(l)/vec2(e))/vec2(2.,3.); t.uvs=1./vec2(e)/vec2(2.,3.);
      t.flatness=.8;
    } else if(j<face){
      // the head, drawn in deep tiles like pixels
      ivec2 l=ivec2(j%f.x,j/f.x);
      float cell=.0225;
      vec2 w=(vec2(l)+.5-vec2(f)*.5)*vec2(cell,-cell);
      float hop=.018*sin(uTime*1.5);
      vec2 o=vec2(f)*.5*cell;
      bool off=length(max(abs(w)-o+.07,0.))>.07;
      bool visor=length(max(abs(w-vec2(0.,-.005))-vec2(.185,.125)+.045,0.))<.045;
      float look=.022*clamp(sin(uTime*.55)*3.,-1.,1.);
      float blink=fract(uTime*.27)>.965?.012:.045;
      bool eye=visor&&abs(abs(w.x-look)-.085)<.028&&abs(w.y-.025)<blink;
      bool smile=visor&&((abs(w.y+.079)<.0115&&abs(w.x-look)<.045)||(abs(w.y+.056)<.0115&&abs(abs(w.x-look)-.056)<.0115));
      t.p=vec3(w.x,w.y+hop,(eye||smile)?.05:(visor?.0:.03));
      t.s=off?vec3(0.):vec3(cell*.95,cell*.95,.34);
      vec3 col=mix(vec3(1.,.35,.12),vec3(1.,.47,.16),step(.75,h.x));
      if(visor) col=vec3(.05,.08,.11);
      if(eye||smile) col=vec3(.42,1.,.68);
      t.tint=vec4(col,1.);
    } else if(j<face+36){
      // ears and antenna
      int n=j-face;
      float cell=.0225, hop=.018*sin(uTime*1.5);
      if(n<20) t.p=vec3((n<10?-1.:1.)*(.2475+cell*(.5+float((n%10)/5))), (float(n%5)-2.)*cell*(n%10<5?1.25:.8)+hop, .02);
      else if(n<24) t.p=vec3(0.,.2025+cell*(.5+float(n-20))+hop,.02);
      else { int b=n-24; t.p=vec3((float(b%4)-1.5)*cell, .2025+cell*(4.5+float(b/4))+hop, .02); }
      t.s=vec3(cell*.95,cell*(n<20?1.2:.95),n<20?.16:(n<24?.03:.09));
      t.tint=vec4(n<20?vec3(.05,.08,.11):(n<24?vec3(.05,.08,.11):mix(vec3(.10,.60,.36),vec3(.42,1.,.68),.5+.5*sin(uTime*3.))),1.);
    } else {
      // loose scraps drift in on the left, tidy rows leave on the right
      int n=j-face-36, m=n%6;
      bool todo=m<3;
      vec2 a=todo?at[m]:vec2(0.), b=todo?vec2(0.):at[m];
      float total=float((N-per*6-face-36)/6), u=fract((float(n/6)+.5)/total+uTime*(todo?.05:.07));
      vec3 c=vec3(mix(a.x,b.x,u),mix(a.y,b.y,smoothstep(0.,1.,u)),-.03);
      vec3 tn=normalize(vec3(b.x-a.x,(b.y-a.y)*6.*u*(1.-u),0.)), sd=vec3(-tn.y,tn.x,0.);
      if(todo){
        // scraps stay behind the card so its word is never covered
        float loose=1.-smoothstep(.15,.95,u);
        t.p=c+vec3(0.,0.,-.17*loose)+(h.yzw-.5)*mix(vec3(.05,.05,.06),vec3(.34,.34,.18),loose)+.012*sin(uTime*(.6+h.x)+h.yzw*TAU);
        t.r=rotAxis(normalize(h.yzx-.5),h.w*6.+uTime*(.4+h.x));
        t.s=vec3(.030,.024,.016)*(.6+.7*h.x);
        t.tint=vec4(m==0?vec3(1.,.80,.20):(m==1?vec3(1.,.47,.62):vec3(.58,.47,1.)),1.);
      } else {
        float w=float((n/6)%8)/8.*TAU;
        vec3 q=cos(w)*sd+sin(w)*vec3(0.,0.,1.);
        t.p=c+q*.032;
        t.r=mat3(tn,cross(q,tn),q);
        t.s=vec3(big?.022:.034,.024,.016);
        t.tint=vec4(mix(vec3(.10,.72,.42),vec3(.35,.90,.58),step(.7,h.x)),1.);
      }
    }
  } else {
    t.p=vec3((h.x-.5)*5., -2.4-h.y*1.5, (h.z-.5)*2.);
  }
  return t;
}

void main(){
  int id=gl_InstanceID;
  vec4 h=hash4(float(id)+1.);
  Tile a=build(uShapeA,uLayerA,uAspA,id,h);
  Tile b=build(uShapeB,uLayerB,uAspB,id,h);

  // place each scene in the world
  mat3 Ra=rotX(uRotA.x)*rotY(uRotA.y), Rb=rotX(uRotB.x)*rotY(uRotB.y);
  vec3 pa=Ra*(a.p*uPosA.z)+vec3(uPosA.xy,0.), pb=Rb*(b.p*uPosB.z)+vec3(uPosB.xy,0.);
  mat3 ra=Ra*a.r, rb=Rb*b.r;

  // tiles leave one after another, left to right, with some looseness
  float order=mix(float(id%uGrid.x)/float(uGrid.x), h.w, .55);
  float e=clamp(uMix*1.7-order*.7,0.,1.);
  e=e*e*(3.-2.*e);
  float mid=sin(PI*e);

  vec3 p=mix(pa,pb,e);
  p+=(h.xyz-.5)*vec3(1.5,1.3,2.0)*mid*uSpread;
  p.z+=mid*.35*uSpread;
  vec3 size=mix(a.s*uPosA.z,b.s*uPosB.z,e)*(1.-.5*mid);
  mat3 r=e<.5?ra:rb;
  r=r*rotAxis(normalize(h.yzx-.5+.001), (e<.5?e:e-1.)*TAU*(.6+h.w));

  // cursor: assembled screens rise like relief, loose shapes part
  vec2 d=p.xy-uMouse; float dist=length(d);
  float near=exp(-dist*dist*26.)*uForce;
  float flatness=mix(a.flatness,b.flatness,e);
  p.z+=near*mix(.10,.30,flatness)*(.45+.9*h.x);
  p.xy+=normalize(d+.0001)*near*mix(.16,.0,flatness);
  r=r*rotAxis(normalize(vec3(-d.y,d.x,.001)), near*mix(1.3,.35,flatness)*(.4+h.y));

  // click: a ring runs outwards
  float sd=length(p.xy-uShock.xy);
  float ring=exp(-sq((sd-uShock.z*1.9)*7.))*exp(-uShock.z*1.7);
  p.z+=ring*.5*(.4+h.z);
  r=r*rotAxis(normalize(h.zxy-.5+.001), ring*2.4);

  // press and hold: whatever is showing falls back into a tangle
  float brk=0.;
  if(abs(uBreak)>.001){
    brk=uBreak>0.?smoothstep(0.,1.,clamp(uBreak*1.5-h.y*.5,0.,1.)):uBreak;
    Tile k=build(9,0.,1.,id,h);
    vec3 mess=rotY(uTime*.35)*(k.p*uBreakSize)+vec3(mix(uPosA.xy,uPosB.xy,e),.15);
    p=mix(p,mess,brk)+(h.zxy-.5)*sin(PI*clamp(brk,0.,1.))*.7;
    size=mix(size,k.s*uBreakSize,clamp(brk,0.,1.));
    r=r*rotAxis(normalize(h.xzy-.5+.001), brk*TAU*(.5+h.z));
  }

  vec3 world=p+r*(aPos*size);
  vec4 lp=uLight*vec4(world,1.);
  vLightPos=lp.xyz*.5+.5;
  gl_Position=uDepthPass?lp:uProj*vec4(world.xy, world.z-uCam, 1.);

  bool first=e<.5;
  vec2 uv=first?a.uv:b.uv, uvs=first?a.uvs:b.uvs;
  vLayer=first?a.layer:b.layer;
  // Cards are cut out, so their sides have to follow the same outline as the front.
  vUv=uv+(abs(aNor.z)>.5||vLayer>LAYERS-.5?vec2(aPos.x+.5,.5-aPos.y):vec2(.5))*uvs;
  vTint=first?a.tint:b.tint;
  vNor=r*aNor;
  vFlat=(aNor.z>.5?1.:0.)*flatness*(1.-clamp(near*1.1+ring*2.+mid+abs(brk)*3.,0.,1.));
}`;

const FRAG = `#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
uniform sampler2DArray uTex;
uniform sampler2DShadow uShadow;
in vec3 vLightPos;
in vec2 vUv;
flat in float vLayer;
in vec4 vTint;
in vec3 vNor;
in float vFlat;
out vec4 o;
float lit(vec3 q){
  float s=0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) s+=texture(uShadow,vec3(q.xy+vec2(x,y)*.0011,q.z-.0022));
  return s/9.;
}
void main(){
  vec3 n=normalize(vNor);
  float sun=lit(vLightPos);
  float key=max(dot(n,normalize(vec3(-.45,.75,.62))),0.);
  float fill=max(dot(n,normalize(vec3(.8,-.2,.5))),0.);
  float shade=mix(.34+.74*key*sun+.16*fill,.62+.38*sun,vFlat);
  vec4 texel=texture(uTex,vec3(vUv,vLayer));
  if(vTint.a==0.&&texel.a<.5) discard; // the corners of the message cards
  vec3 tex=texel.rgb;
  vec3 c=vTint.a<0.?tex*vTint.rgb:mix(tex,vTint.rgb,vTint.a);
  o=vec4(c*shade,1.);
}`;

/* A sheet behind everything that only shows the shadow falling on the page. */
const PAGE_VERT = `#version 300 es
uniform float uAspect, uCam, uZ;
uniform mat4 uLight;
out vec3 vL;
void main(){
  vec2 c=vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.;
  vec3 w=vec3(c*vec2(uAspect,1.)*(uCam-uZ)/uCam, uZ);
  vL=(uLight*vec4(w,1.)).xyz*.5+.5;
  gl_Position=vec4(c,0.,1.);
}`;
const PAGE_FRAG = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow uShadow;
in vec3 vL;
out vec4 o;
void main(){
  float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, s=0.;
  for(int i=0;i<16;i++){
    float r=sqrt((float(i)+.5)/16.)*.022, t=a+float(i)*2.39996;
    s+=texture(uShadow,vec3(vL.xy+vec2(cos(t),sin(t))*r,vL.z-.002));
  }
  o=vec4(0.,0.,0.,(1.-s/16.)*.34);
}`;

type Placed = {
  shape: number;
  layer: number;
  aspect: number;
  x: number;
  y: number;
  s: number;
  rx: number;
  ry: number;
};
type Stop = { el: HTMLElement; scene: Scene; from: number; to: number };

const FOV = (34 * Math.PI) / 180;
const CAM = 1 / Math.tan(FOV / 2);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Orthographic view from the light, wide enough for the whole stage. */
function lightMatrix(halfWidth: number) {
  const n = (v: number[]) => v.map((c) => c / Math.hypot(...v));
  const cross = (a: number[], b: number[]) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const z = n([-0.45, 0.75, 1.1]);
  const x = n(cross([0, 1, 0], z));
  const y = cross(z, x);
  const w = halfWidth + 0.5;
  const h = 2.1;
  const d = 4;
  return [
    x[0] / w, y[0] / h, -z[0] / d, 0,
    x[1] / w, y[1] / h, -z[1] / d, 0,
    x[2] / w, y[2] / h, -z[2] / d, 0,
    0, 0, 0, 1,
  ];
}

function cubeGeometry() {
  const out: number[] = [];
  const faces = [
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
    [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
    [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
    [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  ];
  for (const [n, u, v] of faces)
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]])
      out.push(...[0, 1, 2].map((i) => (n[i] + u[i] * a + v[i] * b) / 2), ...n);
  return new Float32Array(out);
}

/** Turns a word into tile positions, in a box one unit wide. */
function wordPoints(word: string, font: string, count: number) {
  const W = 900;
  const H = 360;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.textAlign = "center";
  g.textBaseline = "middle";
  let px = 340;
  g.font = `900 ${px}px ${font}`;
  px *= Math.min(1, (W * 0.96) / g.measureText(word).width);
  g.font = `900 ${px}px ${font}`;
  g.fillText(word, W / 2, H / 2);
  const data = g.getImageData(0, 0, W, H).data;
  // Five tiles deep, so the face needs count / 5 cells.
  const face = Math.floor(count / 5);
  let pts: number[][] = [];
  // Smallest spacing whose cells can all be covered, so letters have no holes.
  let step = 4;
  for (; step < 40; step += 0.25) {
    pts = [];
    for (let y = step / 2; y < H; y += step)
      for (let x = step / 2; x < W; x += step)
        if (data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 120)
          pts.push([x / W - 0.5, (0.5 - y / H) * (H / W)]);
    if (pts.length <= face) break;
  }
  const out = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const at = Math.floor(((Math.floor(i / 5) % face) / face) * pts.length);
    out.set(pts[at] ?? [0, 0], i * 2);
  }
  return { points: out, size: [step / W, step / W] as [number, number] };
}

/** The cards in the opening: three messages on the left, three finished jobs on the right. */
function drawCards(w: number, h: number, font: string) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.scale(w / 1600, h / 999);
  g.textBaseline = "middle";
  const cards: [string, string, string][] = [
    ["Price?", "#ffcc33", "#101417"],
    ["Hello??", "#ff789e", "#101417"],
    ["Help!", "#9478ff", "#101417"],
    ["Replied", "#ffffff", "#101417"],
    ["Booked", "#ffffff", "#101417"],
    ["Sorted", "#ffffff", "#101417"],
  ];
  cards.forEach(([text, fill, ink], i) => {
    const done = i > 2;
    const x = done ? 800 : 0;
    const y = (i % 3) * 333;
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x + 8, y + 8, 784, done ? 317 : 262, 84);
    g.fill();
    if (!done) {
      // speech bubble tail
      g.beginPath();
      g.moveTo(x + 90, y + 240);
      g.lineTo(x + 90, y + 328);
      g.lineTo(x + 220, y + 240);
      g.fill();
    }
    const left = done ? x + 270 : x + 70;
    const room = done ? 470 : 660;
    const mid = y + (done ? 170 : 144);
    let px = 190;
    g.font = `850 ${px}px ${font}`;
    px *= Math.min(1, room / g.measureText(text).width);
    g.font = `850 ${px}px ${font}`;
    g.fillStyle = ink;
    g.textAlign = done ? "left" : "center";
    g.fillText(text, done ? left : x + 400, mid);
    if (done) {
      g.fillStyle = "#12b866";
      g.beginPath();
      g.arc(x + 148, y + 166, 92, 0, 7);
      g.fill();
      g.strokeStyle = "#ffffff";
      g.lineWidth = 30;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(x + 106, y + 168);
      g.lineTo(x + 137, y + 200);
      g.lineTo(x + 192, y + 136);
      g.stroke();
    }
  });
  return c;
}

export function startTiles(canvas: HTMLCanvasElement, displayFont: string): (() => void) | null {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl2", {
    // With reduced motion the loop rests, so the last frame has to survive.
    preserveDrawingBuffer: reduced.matches,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const link = (vert: string, frag: string) => {
    const vs = compile(gl.VERTEX_SHADER, vert);
    const fs = compile(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) return null;
    const made = gl.createProgram()!;
    gl.attachShader(made, vs);
    gl.attachShader(made, fs);
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(made));
      return null;
    }
    return made;
  };
  const prog = link(VERT, FRAG);
  const page = link(PAGE_VERT, PAGE_FRAG);
  if (!prog || !page) return null;
  gl.useProgram(prog);
  const cache = new Map<string, WebGLUniformLocation | null>();
  const U = (n: string) => {
    if (!cache.has(n)) cache.set(n, gl.getUniformLocation(prog, n));
    return cache.get(n)!;
  };

  const small = window.innerWidth < 800;
  const grid = small ? [60, 40] : [96, 60];
  const ring = small ? [80, 30] : [120, 48];
  const count = grid[0] * grid[1];
  gl.uniform2i(U("uGrid"), grid[0], grid[1]);
  gl.uniform2i(U("uRing"), ring[0], ring[1]);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cubeGeometry(), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const words: [string, number, string][] = [
    ["SKUT", 2, "uT1Size"],
    ["HI!", 3, "uT2Size"],
  ];
  const wordBuffers = words.map(([, loc]) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, count * 8, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(loc, 1);
    return b;
  });
  const writeWords = () =>
    words.forEach(([word, , uniform], i) => {
      const { points, size } = wordPoints(word, displayFont, count);
      gl.bindBuffer(gl.ARRAY_BUFFER, wordBuffers[i]);
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
      gl.uniform2f(U(uniform), size[0], size[1]);
    });
  writeWords();

  let dead = false;
  document.fonts.load(`900 40px ${displayFont}`, "SKUTHI!").then(() => {
    if (!dead) {
      writeWords();
      wake();
    }
  });

  const TW = small ? 800 : 1600;
  const TH = small ? 500 : 1000;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  const levels = Math.floor(Math.log2(TW)) + 1;
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, TW, TH, TILE_IMAGES.length + 1);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);

  let intro = 0;
  let ready = false;
  const images = TILE_IMAGES.map(async (src) => {
    const blob = await (await fetch(src)).blob();
    return createImageBitmap(blob, { resizeWidth: TW, resizeHeight: TH, resizeQuality: "high" });
  });
  const cardFont = document.fonts.load(`850 40px ${displayFont}`, "Price?").catch(() => {});
  Promise.all([Promise.allSettled(images), cardFont]).then(([all]) => {
    if (dead) return;
    all.forEach((r, i) => {
      if (r.status !== "fulfilled") return;
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, TW, TH, 1, gl.RGBA, gl.UNSIGNED_BYTE, r.value);
      r.value.close();
    });
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, TILE_IMAGES.length, TW, TH, 1, gl.RGBA, gl.UNSIGNED_BYTE, drawCards(TW, TH, displayFont));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    ready = true;
    wake();
  });

  // Shadow map. The blank stands in while the real one is being drawn.
  const shadowSize = small ? 1024 : 2048;
  const depthTexture = (size: number) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    return t;
  };
  const blank = depthTexture(1);
  const shadowMap = depthTexture(shadowSize);
  const shadowBuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(U("uTex"), 0);
  gl.uniform1i(U("uShadow"), 1);
  const P = (n: string) => gl.getUniformLocation(page, n);
  const pageAt = { aspect: P("uAspect"), light: P("uLight"), z: P("uZ") };
  gl.useProgram(page);
  gl.uniform1i(P("uShadow"), 1);
  gl.uniform1f(P("uCam"), CAM);

  gl.useProgram(prog);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);

  let vw = 0;
  let vh = 0;
  let asp = 1;
  let stops: Stop[] = [];

  const measure = () => {
    stops = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      const mid = top + r.height / 2;
      // Hold while the section fills the view, then travel to the next.
      const pad = vh * 0.18;
      const scene = JSON.parse(el.dataset.scene!) as Scene;
      const copy = scene.shape === SHAPE.works && asp < 0.9 && el.querySelector(".copy");
      if (copy) {
        // Phones differ in height, so fit the scene between the menu and the headline.
        const above = 78;
        const below = copy.getBoundingClientRect().top - r.top - 12;
        const room = (Math.max(below - above, 120) * 2) / vh;
        scene.m = { ...scene.m, y: 1 - (above + below) / vh, w: Math.min(scene.m?.w ?? 1, room / 1.36 / (2 * asp)) };
      }
      return {
        el,
        scene,
        from: Math.min(mid, top + vh / 2) - pad,
        to: Math.max(mid, top + r.height - vh / 2) + pad,
      };
    });
  };
  const resize = () => {
    vw = canvas.clientWidth;
    vh = canvas.clientHeight;
    asp = vw / vh;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const f = CAM;
    const n = 0.1;
    const r = 20;
    gl.uniformMatrix4fv(U("uProj"), false, [
      f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0,
    ]);
    const light = lightMatrix(asp);
    gl.uniformMatrix4fv(U("uLight"), false, light);
    gl.useProgram(page);
    gl.uniform1f(pageAt.aspect, asp);
    gl.uniform1f(pageAt.z, asp < 0.9 ? -0.25 : -0.5);
    gl.uniformMatrix4fv(pageAt.light, false, light);
    gl.useProgram(prog);
    measure();
    wake();
  };

  const place = (raw: Scene): Placed => {
    const s = asp < 0.9 ? { ...raw, ...raw.m } : raw;
    let width = (s.w ?? 0.5) * 2 * asp;
    const aspect = s.aspect || 1.6;
    if (s.shape === SHAPE.screen) width = Math.min(width, 1.5 * aspect, asp < 0.9 ? 0.92 * aspect : 9);
    if (s.shape === SHAPE.ring) width = Math.min(width, 2.3);
    // Keeps the top cards clear of the menu on upright tablets.
    if (s.shape === SHAPE.works) width = Math.min(width, asp < 0.9 ? 0.56 : 1.05);
    return {
      shape: s.shape,
      layer: s.layer ?? 0,
      aspect,
      x: (s.x ?? 0) * asp,
      y: s.y ?? 0,
      s: width,
      rx: s.rx ?? 0,
      ry: s.ry ?? 0,
    };
  };

  const root = document.documentElement;
  let themed: HTMLElement | null = null;
  const setTheme = (el: HTMLElement) => {
    if (el === themed) return;
    themed = el;
    root.style.setProperty("--bg", el.dataset.bg!);
    root.style.setProperty("--ink", el.dataset.ink!);
  };

  let p = -1;
  const target = () => {
    const c = window.scrollY + vh / 2;
    let i = 0;
    while (i < stops.length - 1 && c >= stops[i + 1].from) i++;
    if (i >= stops.length - 1 || c <= stops[i].to) return i;
    return i + clamp((c - stops[i].to) / (stops[i + 1].from - stops[i].to), 0, 1);
  };

  // Hovering a project name shows it straight away.
  let from: Scene | null = null;
  let to: Scene | null = null;
  let hold: Scene | null = null;
  let hoverT = 0;
  const preview = (s: Scene | null) => {
    if (s === hold) return;
    hold = s;
    if (s) {
      if (to && hoverT > 0.5) {
        from = to;
        hoverT = 0;
      }
      to = s;
    } else if (from) {
      from = null;
      hoverT = Math.max(hoverT, 0.5);
    }
    wake();
  };
  const previews = new WeakMap<HTMLElement, Scene>();
  const onOver = (e: Event) => {
    const el = (e.target as HTMLElement).closest?.<HTMLElement>("[data-preview]");
    if (!el) return preview(null);
    if (!previews.has(el)) previews.set(el, JSON.parse(el.dataset.preview!));
    preview(previews.get(el)!);
  };
  const onOut = () => preview(null);

  const mouse = { x: 9, y: 9, tx: 9, ty: 9, f: 0, tf: 0 };
  const shock = { x: 0, y: 0, t: 9 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const nx = ((e.clientX / vw) * 2 - 1) * asp;
    const ny = 1 - (e.clientY / vh) * 2;
    if (mouse.tx === 9) {
      mouse.x = nx;
      mouse.y = ny;
    }
    mouse.tf = Math.min(1, mouse.tf + Math.hypot(nx - mouse.tx, ny - mouse.ty) * 2.5);
    mouse.tx = nx;
    mouse.ty = ny;
    wake();
  };
  // Held: spring towards the tangle. Released: spring back, slightly past, and settle.
  const held = { on: false, v: 0, x: 0, timer: 0 };
  const release = () => {
    clearTimeout(held.timer);
    held.on = false;
    delete root.dataset.broken;
    wake();
  };
  const onDown = (e: PointerEvent) => {
    if (reduced.matches || e.button > 0) return;
    if ((e.target as HTMLElement).closest("a,button,summary,h1,h2,h3,p,li,dl")) return;
    held.timer = window.setTimeout(() => {
      held.on = true;
      root.dataset.broken = "";
      wake();
    }, 170);
    shock.x = ((e.clientX / vw) * 2 - 1) * asp;
    shock.y = 1 - (e.clientY / vh) * 2;
    shock.t = 0;
    wake();
  };

  const setScene = (k: "A" | "B", s: Placed, time: number) => {
    const sway = reduced.matches ? 0 : 1;
    const mx = mouse.tx === 9 ? 0 : mouse.x / asp;
    const my = mouse.ty === 9 ? 0 : mouse.y;
    gl.uniform1i(U(`uShape${k}`), s.shape);
    gl.uniform1f(U(`uLayer${k}`), s.layer);
    gl.uniform1f(U(`uAsp${k}`), s.aspect);
    gl.uniform3f(U(`uPos${k}`), s.x, s.y, s.s);
    gl.uniform2f(
      U(`uRot${k}`),
      s.rx + sway * (-my * 0.09 + Math.sin(time * 0.5) * 0.012),
      s.ry + sway * (mx * 0.13 + Math.cos(time * 0.4) * 0.015),
    );
  };

  let raf = 0;
  let last = 0;
  let time = 4;
  const frame = (now: number) => {
    raf = 0;
    if (dead || !stops.length) return;
    const dt = clamp((now - last) / 1000 || 0.016, 0, 0.05);
    last = now;
    const still = reduced.matches;
    if (!still) time += dt;

    const t = target();
    setTheme(stops[Math.round(t)].el);
    if (p < 0) p = Math.round(t);
    // The arrival plays out on the scene it started on, then the scroll catches up.
    const arriving = intro < 1 && !still;
    if (!arriving) p = still ? Math.round(t) : p + (t - p) * (1 - Math.exp(-dt * 7));
    if (!arriving && Math.abs(t - p) < 0.0005) p = t;

    const goal = hold ? 1 : 0;
    hoverT = still ? goal : clamp(hoverT + Math.sign(goal - hoverT) * dt * 1.5, 0, 1);
    if (!hold && hoverT === 0) to = null;

    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 12));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 12));
    mouse.tf *= Math.exp(-dt * 1.1);
    mouse.f += ((still ? 0 : mouse.tf) - mouse.f) * (1 - Math.exp(-dt * 8));
    shock.t += dt;
    // At the top the tiles arrive tangled, pause, then solve. Elsewhere they just arrive.
    const opening = p === 0;
    const ahead = Math.abs(t - p);
    const hurry = ahead > 1 ? 9 : ahead > 0.3 ? 3 : 1;
    if (ready) intro = still ? 1 : Math.min(1, intro + (dt * hurry) / (opening ? 3.6 : 1.4));

    const aim = held.on ? 1 : 0;
    held.v += ((aim - held.x) * (held.on ? 26 : 60) - held.v * (held.on ? 9 : 10)) * dt;
    held.x += held.v * dt;
    if (!held.on && Math.abs(held.x) < 0.001 && Math.abs(held.v) < 0.01) held.x = held.v = 0;

    let i = Math.min(Math.floor(p), stops.length - 1);
    let mix = p - i;
    let a = stops[i].scene;
    let b = stops[Math.min(i + 1, stops.length - 1)].scene;
    if (to && Math.abs(p - Math.round(p)) < 0.02) {
      i = Math.round(p);
      a = from ?? stops[i].scene;
      b = to;
      mix = hoverT;
    }
    if (intro < 1) {
      const goal = a;
      const tangle = { ...a, shape: SHAPE.tangle, w: 0.235, m: { ...a.m, w: 0.41 } };
      a = { ...a, shape: SHAPE.away };
      b = opening ? tangle : goal;
      mix = opening ? clamp(intro / 0.34, 0, 1) : intro;
      if (opening && intro > 0.5) {
        a = tangle;
        b = goal;
        mix = (intro - 0.5) / 0.5;
      }
    }

    const hidden = a.shape === SHAPE.away && (mix === 0 || b.shape === SHAPE.away);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (ready && !hidden) {
      const pa = place(a);
      const pb = place(b);
      setScene("A", pa, time);
      setScene("B", pb, time);
      gl.uniform1f(U("uBreak"), held.x);
      gl.uniform1f(U("uBreakSize"), asp < 0.9 ? 0.42 : 0.8);
      gl.uniform1f(U("uCam"), CAM);
      gl.uniform1f(U("uTime"), time);
      gl.uniform1f(U("uMix"), mix);
      gl.uniform1f(U("uSpread"), asp < 0.9 ? 0.55 : 1);
      gl.uniform2f(U("uMouse"), mouse.x, mouse.y);
      gl.uniform1f(U("uForce"), mouse.f);
      gl.uniform3f(U("uShock"), shock.x, shock.y, shock.t);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, blank);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
      gl.viewport(0, 0, shadowSize, shadowSize);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(U("uDepthPass"), 1);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, shadowMap);
      gl.useProgram(page);
      gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(prog);
      gl.uniform1i(U("uDepthPass"), 0);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
    }
    const settled = p === (still ? Math.round(t) : t) && hoverT === goal && mix % 1 === 0;
    if (!(settled && (still || hidden))) wake();
  };
  function wake() {
    if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  ro.observe(document.body);
  const onLost = (e: Event) => e.preventDefault();
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  window.addEventListener("blur", release);
  document.addEventListener("pointerover", onOver, { passive: true });
  document.addEventListener("focusin", onOver);
  document.addEventListener("focusout", onOut);
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", onLost);

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener("scroll", wake);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", release);
    window.removeEventListener("blur", release);
    clearTimeout(held.timer);
    delete root.dataset.broken;
    document.removeEventListener("pointerover", onOver);
    document.removeEventListener("focusin", onOver);
    document.removeEventListener("focusout", onOut);
    document.removeEventListener("visibilitychange", wake);
    canvas.removeEventListener("webglcontextlost", onLost);
    root.style.removeProperty("--bg");
    root.style.removeProperty("--ink");
  };
}
