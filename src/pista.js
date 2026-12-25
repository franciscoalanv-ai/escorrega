import * as THREE from 'three';
import { UTIL, DOBRA, CEU_COR } from './glsl.js';
import { VAO } from './mundos.js';
const PASSO = 1.8, LIN = 136, COL = 64;
export function criarPista(U) {
  const pos = new Float32Array((LIN + 1) * (COL + 1) * 3), idx = []; let n = 0;
  for (let j = 0; j <= LIN; j++) for (let i = 0; i <= COL; i++) { const c = i / COL * 2 - 1; pos[n++] = Math.sign(c) * Math.abs(c) ** 1.35; pos[n++] = 0; pos[n++] = j * PASSO - 14.4; }
  for (let j = 0; j < LIN; j++) for (let i = 0; i < COL; i++) { const a = j * (COL + 1) + i, b = a + COL + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide,
    vertexShader: UTIL + DOBRA + /* glsl */`
    uniform float uRel,uLarg,uFr; uniform int uFimSeg; varying vec3 vP; varying vec3 vW; varying float vH;
    float relevo(float u,float s){ float o=max(abs(u)-uLarg-1.5,0.); return uRel*smoothstep(0.,16.,o)*(.35+.65*(.5+.5*sin(u*.19+sin(s*.043)*2.)*cos(s*.061+u*.07)))+o*o*.002*uRel*.4; }
    void main(){
      float lim=uK>.0004?min(72.,3.14159/uK):(uK<-.0004?min(72.,2.6/-uK):72.);
      float d=position.z-mod(uS,1.8), u=position.x*lim, s=uS+d;
      float r=s-(uFr${VAO[0].toFixed(1)}); float h=relevo(u,s); if(uFimSeg==0&&r<0.&&r>-20.){ float x=(r+20.)/20.; h+=3.*x*x; }
      vP=vec3(u,d,s); vH=h; vec3 w=dobra(vec3(u,h,d)); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
    fragmentShader: UTIL + CEU_COR + /* glsl */`
    uniform float uFr,uLarg,uVel; uniform int uA,uB,uFimSeg; uniform float uRastro[20]; uniform float uNoChao; varying vec3 vP; varying vec3 vW; varying float vH;
    float celula(vec2 p,out float borda){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o=vec2(h21(i+g),h21(i+g+31.)); o=.5+.38*sin(uTempo*.5+6.28*o); float r=length(g+o-f); if(r<a){b=a;a=r;}else if(r<b)b=r; } borda=b-a; return a; }
    vec3 pele(int t,float u,float s,out float molhado,out float brilho){ molhado=.55; brilho=0.; float n=ruido(vec2(u,s)*.45), au=abs(u);
      if(t==0){ float b=ruido(vec2(u*1.7,3.)),b2=ruido(vec2(u*5.5,9.)); vec3 c=mix(vec3(.10,.11,.24),vec3(.55,.50,.78),b*b); c=mix(c,vec3(.95,.82,.80),smoothstep(.62,.95,b2)*.45); vec2 gp=vec2(u*2.6,s*1.6),gi=floor(gp),gf=fract(gp)-.5; float g=h21(gi); brilho=step(.965,g)*smoothstep(.30,.0,length(gf*vec2(1.,.55)))*1.1; molhado=.6; return c*(.75+.4*n); }
      if(t==1){ float o=sin(s*1.5+u*.35+n*5.+sin(u*.3)*2.); vec3 c=mix(vec3(.62,.24,.20),vec3(.96,.55,.32),.5+.35*o+.2*n); molhado=.38; return c*(.8+.05*vH); }
      if(t==2){ float b; celula(vec2(u,s)*.32+n*.6,b); float ca=pow(1.-smoothstep(0.,.28,b),2.); vec3 c=mix(vec3(.05,.30,.38),vec3(.22,.60,.58),n); brilho=ca*.30; molhado=.45; return c; }
      if(t==3){ float tr=1.-smoothstep(uLarg-.6,uLarg+.9,au+n*.8); float sulco=smoothstep(.35,.0,abs(au-2.1)); vec3 terra=mix(vec3(.34,.20,.13),vec3(.50,.31,.19),n)-sulco*.10; float fil=.5+.5*sin(u*1.9); vec3 mato=mix(vec3(.24,.34,.10),vec3(.70,.62,.20),fil*.6+n*.4); molhado=.55*tr; return mix(mato,terra,tr); }
      if(t==4){ float b; float a=celula(vec2(u,s)*.17,b); float f=1.-smoothstep(.02,.09,b); vec3 c=mix(vec3(.22,.13,.45),vec3(.48,.32,.72),n*.6+a*.4); brilho=f*.55; molhado=.5; return mix(c,vec3(.25,.85,.80),f); }
      if(t==5){ float b; float a=celula(vec2(u*.32,s*.24),b); float f=1.-smoothstep(.0,.16,b); vec3 c=mix(vec3(.62,.95,.62),vec3(.06,.42,.36),smoothstep(0.,.75,a)); molhado=.6; brilho=f*.12; return mix(c,vec3(.03,.26,.26),f*.7)*(.8+.35*sin(s*.09+uTempo*1.2)*.5+.1); }
      if(t==6){ float f=ruido(vec2(u*2.6+sin(s*.12)*.8,s*.16)); vec3 c=mix(vec3(.36,.03,.09),vec3(.86,.20,.22),f); float p=pow(.5+.5*sin(s*.075-uTempo*2.6),6.); brilho=p*.16*(1.-uCalmo); float an=smoothstep(.86,1.,sin(s*.42)); molhado=.65; return mix(c,vec3(1.,.55,.45),an*.35); }
      if(t==7){ float v=ruido(vec2(u*.4+s*.02,s*.05)); vec3 c=mix(vec3(.02,.12,.15),vec3(.10,.38,.38),v); float r=pow(.5+.5*sin(u*.52+s*.045),24.); vec2 q=vec2(u*1.1,s*.5),qi=floor(q),qf=fract(q)-.5; float e=h21(qi+3.); float es=step(.90,e)*smoothstep(.16,.0,length(qf*vec2(1.,2.)))*(.6+.4*sin(uTempo+e*50.)); float rot=smoothstep(.0,.6,sin(s*.0196+.6))*step(abs(abs(u)-15.),6.); vec3 papel=vec3(.86,.80,.64)*(.8+.2*ruido(vec2(u*3.,s*3.))); float linha=step(.62,fract(u*.55))*step(.25,ruido(vec2(s*.9,floor(u*.55)*7.))); papel=mix(papel,vec3(.28,.26,.36),linha*.8*step(abs(abs(u)-15.),5.)); brilho=(r*.42+es*1.3)*(1.-rot); molhado=mix(.85,.12,rot); return mix(c,papel,rot*.9); }
      if(t==8){ float b; float a=celula(vec2(u,s)*.30+ruido(vec2(u,s)*.6+uTempo*.15)*.8,b); vec3 c=mix(vec3(.80,.96,1.),vec3(.16,.46,.95),smoothstep(.05,.8,a)); c=mix(c,vec3(.04,.12,.50),(1.-smoothstep(0.,.13,b))*.85); brilho=smoothstep(.45,.0,a)*.28; molhado=.15; return c; }
      if(t==9){ float an=u*uK; float e=an*2.+s*.045-uTempo*.5; float f=.5+.5*sin(e*3.+ruido(vec2(an*4.,s*.08))*3.); float l=pow(.5+.5*sin(e*9.),16.); vec3 c=.42+.36*cos(vec3(0.,1.6,3.6)+s*.022+f*1.8+4.2); c*=.35+.65*f; brilho=l*.38; vec2 q=vec2(an*16.,s*.45),i=floor(q); float g=h21(i); brilho+=step(.93,g)*smoothstep(.25,.0,length((fract(q)-.5)*vec2(1.,.5))); molhado=.35; return c; }
      if(t==10){ float r=ruido(vec2(u*1.2,s*.5)); vec3 c=mix(vec3(.86,.62,.48),vec3(.97,.78,.64),r*.6+n*.4); vec2 q=vec2(u,s)*.55,i=floor(q),f=fract(q)-.5; float p=smoothstep(.22,.05,length(f-(vec2(h21(i),h21(i+5.))-.5)*.4)); c=mix(c,vec3(.45,.24,.18),p*.75); float fi=smoothstep(.93,1.,sin(u*2.6+sin(s*.13+u*.4)*3.)); c=mix(c,vec3(.24,.14,.10),fi*.6*smoothstep(uLarg-2.,uLarg+3.,au)); molhado=.28; return c; }
      if(t==11){ float b; celula(vec2(u,s)*.55+n*.7,b); float l=1.-smoothstep(0.,.14,b); float b2; celula(vec2(u*.9,s*.9)*1.7,b2); vec3 c=mix(vec3(.74,.46,.33),vec3(.93,.66,.49),n); c=mix(c,vec3(.50,.27,.20),l*.55); c*=.92+.10*smoothstep(0.,.2,b2); vec2 q=vec2(u,s)*.22,i=floor(q); float g=smoothstep(.16,.08,length(fract(q)-.5-(vec2(h21(i+2.),h21(i+8.))-.5)*.5))*step(.55,h21(i)); c=mix(c,vec3(.45,.24,.22),g*.8); molhado=.55; return c; }
      if(t==12){ float a=.5+.5*sin(s*.62+sin(u*.4)*.8+n*2.); vec3 c=mix(vec3(.52,.10,.20),vec3(.96,.50,.52),a*.75+n*.25); float v=smoothstep(.06,.0,abs(ruido(vec2(u*.35,s*.12))-.5)); c=mix(c,vec3(.45,.08,.30),v*.5); molhado=.85; return c; }
      if(t==13){ float d1=ruido(vec2(u*.35+n*1.5,s*.16)); float a=.5+.5*sin(d1*22.); vec3 c=mix(vec3(.45,.09,.24),vec3(.93,.46,.56),a); float ac=smoothstep(.52,.62,ruido(vec2(u*.28+9.,s*.09)+uTempo*.02)); vec2 q=vec2(u,s)*1.1+vec2(0.,uTempo*.3),i=floor(q); float bo=smoothstep(.30,.24,length(fract(q)-.5))*smoothstep(.14,.22,length(fract(q)-.5))*step(.6,h21(i)); c=mix(c,mix(vec3(.62,.78,.18),vec3(.90,.98,.45),bo+n*.3),ac*.92); brilho=ac*.10; molhado=.8; return c; }
      if(t==14){ float o=ruido(vec2(u*.5+uTempo*.4,s*.22))*.6+ruido(vec2(u*1.4-uTempo*.5,s*.7))*.4; vec3 c=mix(vec3(.02,.22,.42),vec3(.12,.60,.70),o+vH*.05); float es=smoothstep(.66,.80,o+.10*sin(s*.3+u*.3)); c=mix(c,vec3(.95,1.,1.),es*.85); molhado=.9; return c; }
      if(t==15){ vec3 c=mix(vec3(.02,.05,.13),vec3(.05,.16,.28),n); vec2 q=vec2(u,s)*.8,i=floor(q),f=fract(q)-.5; float h=h21(i); float p=step(.70,h)*smoothstep(.30,.0,length(f-(vec2(h21(i+3.),h21(i+6.))-.5)*.5))*(.55+.45*sin(uTempo*1.4+h*60.)); float ve=smoothstep(.05,.0,abs(ruido(vec2(u*.22,s*.10))-.5)); c+=mix(vec3(.1,.9,1.),vec3(.8,.3,1.),h21(i+11.))*p*.85+vec3(.05,.75,.85)*ve*.65; molhado=.35; return c; }
      if(t==16){ float a=.5+.5*sin(u*1.5+sin(s*.1)*.6); vec3 c=mix(vec3(.38,.10,.32),vec3(.90,.48,.62),a*.6+n*.4); float w=smoothstep(.55,1.,sin(s*.22-uTempo*.8)); c*=.86+.20*w; float ag=1.-smoothstep(3.,7.5,au+n*3.); c=mix(c,mix(vec3(.10,.34,.50),vec3(.45,.78,.88),n),ag*.8); molhado=.8; return c; }
      if(t==17){ float tr=1.-smoothstep(uLarg-.8,uLarg+.6,au+n*.9); vec3 terra=mix(vec3(.17,.13,.20),vec3(.30,.24,.30),n); float po=smoothstep(.60,.66,ruido(vec2(u*.5,s*.2)+4.))*tr; vec3 mato=mix(vec3(.05,.14,.14),vec3(.16,.34,.22),n); molhado=mix(.1,.35,tr)+po*.6; return mix(mato,terra,tr); }
      if(t==18){ float b; float a=celula(vec2(u,s)*.42+n*.5,b); float ca=.5+.5*sin(s*.5+u*.2+n*6.); vec3 c=mix(vec3(.26,.13,.07),vec3(.68,.42,.23),n*.5+ca*.3+.2*(1.-a)); float pd=smoothstep(.33,.25,a)*step(.5,h21(floor(vec2(u,s)*.42))); c=mix(c,vec3(.80,.64,.46),pd*.6); molhado=.22; return c; }
      if(t==19){ float f=ruido(vec2(u*1.1+sin(s*.05)*2.,s*.18)); vec3 c=mix(vec3(.93,.90,.66),vec3(1.,.98,.86),f); float ve=smoothstep(.05,.0,abs(ruido(vec2(u*.3,s*.05)+7.)-.5)); c=mix(c,vec3(.72,.84,.42),ve*.6); float ca=smoothstep(.75,.95,sin(s*.0433)); c=mix(c,vec3(.86,.16,.18),ca*.85*smoothstep(.35,.6,f+.3)); molhado=.6; return c*.92; }
      if(t==21){ vec2 q=vec2(u,s)/4.6,i=floor(q),f=fract(q)-.5; float h=h21(i); vec3 c=h<.34?vec3(.50,.61,.79):h<.67?vec3(.84,.55,.61):vec3(.55,.77,.72); float e=max(abs(f.x),abs(f.y)); float es=h21(i+9.); if(es>.6) c=mix(c,vec3(.96,.93,.96),step(.5,fract((es>.8?f.x:f.y)*7.))*.5); else if(es>.3){ vec2 z=fract(f*5.)-.5; c=mix(c,vec3(.97,.94,.97),smoothstep(.26,.2,length(z))*.75); } c*=1.08-.42*smoothstep(.25,.5,e); float li=smoothstep(.022,.012,abs(e-.455))*step(.4,fract((abs(f.x)>abs(f.y)?q.y:q.x)*9.)); c=mix(c,vec3(.98,.95,.98),li); molhado=.12; return c; }
      if(t==22){ vec2 q=vec2(u*.95,s*.95),f=fract(q)-.5; float fu=smoothstep(.24,.19,length(f)); float an=u*uK; float ne=smoothstep(.93,.985,cos(an*3.)); vec3 c=mix(vec3(.60,.74,.83),vec3(.74,.85,.91),.5+.5*sin(u*.9)); c=mix(c,vec3(.16,.30,.40),fu*(1.-ne)); c=mix(c,vec3(.90,.95,.98),ne); float es=smoothstep(.54,.64,ruido(vec2(u*.3,s*.12-uTempo*.12))*.7+ruido(vec2(u*1.2,s*.9))*.3); vec2 b=vec2(u,s)*1.6; float bo=smoothstep(.5,.2,length(fract(b)-.5)); c=mix(c,mix(vec3(.86,.84,.98),vec3(1.),bo),es*.95); molhado=.8*(1.-es*.7); return c; }
      if(t==23){ float z=abs(fract(u*.9)-.5)*2.; float v=fract(s*.9+z*.62); float fa=mod(floor((s+z*.6)/9.),3.); vec3 c=fa<.5?vec3(.91,.51,.48):fa<1.5?vec3(.97,.88,.87):vec3(.22,.50,.57); float so=smoothstep(.0,.28,v)*smoothstep(1.,.72,v)*smoothstep(1.,.80,z)*smoothstep(0.,.16,z); c=mix(vec3(.24,.14,.32),c,.30+.70*so); molhado=.06; return c; }
      if(t==24){ float rio=smoothstep(9.5,6.5,au+n*4.); float r=pow(.5+.5*sin(u*.5+s*.03),18.); vec3 vi=mix(vec3(.62,.36,.42),vec3(.92,.72,.70),ruido(vec2(u*.3,s*.04))); float ri=ruido(vec2(u*3.2,s*.22-uTempo*.9)); vec3 ar=mix(vec3(.66,.33,.25),vec3(.94,.62,.52),ri*.75+n*.25); brilho=r*.4*(1.-rio); molhado=mix(.8,.12,rio); return mix(vi,ar,rio); }
      if(t==25){ float z=s/3.1,i=floor(z),f=fract(z); vec3 c=mix(vec3(.80,.79,.88),vec3(.97,.96,1.),h11(i)*.4+.6); float fr=smoothstep(.0,.045,f)*smoothstep(1.,.955,f); c*=mix(.72,1.,smoothstep(0.,.3,f)); c=mix(vec3(.13,.11,.22),c,fr); float mg=smoothstep(uLarg+1.2,uLarg+2.,au); c=mix(c,mix(vec3(.30,.05,.15),vec3(.46,.12,.24),n),mg); float ap=exp(-abs(s-uS-3.)*.5)*(1.-mg); c=mix(c,vec3(1.,.62,.78),ap*.45*step(abs(floor(uS/3.1+.3)-i),.5)); molhado=mix(.55,.05,mg); return c; }
      if(t==26){ float g=.5+.5*sin(u*9.); float fx=smoothstep(.92,.97,sin(u*.62+.4)); vec3 c=mix(vec3(.20,.09,.36),vec3(.44,.25,.66),g*.7+n*.2); c=mix(c,vec3(.62,.46,.80),fx*.8); float le=pow(.5+.5*sin(u*.42+s*.018-uTempo*.3),14.); c+=vec3(1.,.45,.62)*le*.45; molhado=.6; return c; }
      float o=ruido(vec2(u*.28,s*.20))*.6+ruido(vec2(u*.8,s*.6))*.4; vec3 c=mix(vec3(.78,.62,.80),vec3(1.,.96,.95),smoothstep(.25,.75,o+vH*.05)); c=mix(c,vec3(1.,.76,.70),smoothstep(.5,.2,o)*.35); molhado=.18; return c; }
    void main(){
      float u=vP.x,d=vP.y,s=vP.z,au=abs(u);
      float b=s-uFr; float serra=(ruido(vec2(u*.9,2.))-.5)*5.*smoothstep(0.,8.,au);
      if(uFimSeg==0&&b>${VAO[0].toFixed(1)}+min(serra,0.)&&b<${(VAO[1] - 16).toFixed(1)}+serra) discard;
      int t=uA; float iri=0.;
      if(b>0.&&uFimSeg==0){ float n=ruido(vec2(u,s)*.22)*.7+ruido(vec2(u,s)*.9)*.3; float q=uT*1.3-.15; if(n<q) t=uB; iri=smoothstep(.12,0.,abs(n-q))*step(.001,uT)*step(uT,.999); }
      if(t==0&&au>13.+7.*ruido(vec2(u*2.,s*.3))) discard;
      float mo,br; vec3 c=pow(pele(t,u,s,mo,br),vec3(1.55))*1.12;
      vec3 N=normalize(cross(dFdx(vW),dFdy(vW))); vec3 V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N;
      float lz=.62+.38*N.y; c*=mix(vec3(.8),uLuz,.55)*lz*1.12;
      // água: reflexo falso do céu com ondulação
      float on=(ruido(vec2(u*1.3,s*.55+uTempo*.6))-.5)*.16; vec3 R=reflect(-V,normalize(N+vec3(on,0.,on*.6))); float fr=pow(1.-max(dot(N,V),0.),3.);
      float pista=1.-smoothstep(uLarg,uLarg+3.,au); float mol=mo*mix(.35,1.,pista);
      c=mix(c,corCeu(max(R.y,.02)),clamp(.10+fr*.9,0.,1.)*mol); c+=uLuz*br;
      // rastro em V
      if(d<1.2&&uNoChao>0.){ float at=max(-d,0.); float k=min(at/1.2,18.99); int i=int(k); float x0=0.,x1=0.; for(int j=0;j<20;j++){ if(j==i)x0=uRastro[j]; if(j==i+1)x1=uRastro[j]; } float x=u-mix(x0,x1,fract(k));
        float ab=.82+at*.42; float cr=smoothstep(.34,.0,abs(abs(x)-ab)); float dentro=smoothstep(ab,ab*.3,abs(x)); float esp=ruido(vec2(x*5.,s*2.2)); float f=exp(-at*.10)*uNoChao*smoothstep(1.2,0.,d);
        c=mix(c,mix(uHoriz,vec3(1.),.65),(cr*(.45+.55*esp)*.85+dentro*.16*esp)*f*uVel); }
      if(uFimSeg==1){ float l=s-(uFr-34.); if(l>0.&&l<5.){ vec2 q=floor(vec2(u/1.25,l/1.25)); c=mix(vec3(.05,.05,.12),vec3(1.),mod(q.x+q.y,2.)); } }
      c=mix(c,.55+.45*cos(vec3(0.,2.1,4.2)+s*.12+u*.2+uTempo),iri*.8);
      float fog=1.-exp(-pow(max(d,0.)*.0078,2.)); c=mix(c,uHoriz,fog*.97);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const p = new THREE.Mesh(g, m); p.frustumCulled = false; return p;
}
