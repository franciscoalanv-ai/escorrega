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
    uniform float uRel,uLarg,uFr; varying vec3 vP; varying vec3 vW; varying float vH;
    float relevo(float u,float s){ float o=max(abs(u)-uLarg-1.5,0.); return uRel*smoothstep(0.,16.,o)*(.35+.65*(.5+.5*sin(u*.19+sin(s*.043)*2.)*cos(s*.061+u*.07)))+o*o*.002*uRel*.4; }
    void main(){
      float lim=uK>.0004?min(72.,3.14159/uK):(uK<-.0004?min(72.,2.6/-uK):72.);
      float d=position.z-mod(uS,1.8), u=position.x*lim, s=uS+d;
      float r=s-(uFr${VAO[0].toFixed(1)}); float h=relevo(u,s); if(r<0.&&r>-20.){ float x=(r+20.)/20.; h+=3.*x*x; }
      vP=vec3(u,d,s); vH=h; vec3 w=dobra(vec3(u,h,d)); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
    fragmentShader: UTIL + CEU_COR + /* glsl */`
    uniform float uFr,uLarg,uVel; uniform int uA,uB; uniform float uRastro[20]; uniform float uNoChao; varying vec3 vP; varying vec3 vW; varying float vH;
    float celula(vec2 p,out float borda){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o=vec2(h21(i+g),h21(i+g+31.)); o=.5+.38*sin(uTempo*.5+6.28*o); float r=length(g+o-f); if(r<a){b=a;a=r;}else if(r<b)b=r; } borda=b-a; return a; }
    vec3 pele(int t,float u,float s,out float molhado,out float brilho){ molhado=.55; brilho=0.; float n=ruido(vec2(u,s)*.45), au=abs(u);
      if(t==0){ float b=ruido(vec2(u*1.7,3.)),b2=ruido(vec2(u*5.5,9.)); vec3 c=mix(vec3(.10,.11,.24),vec3(.55,.50,.78),b*b); c=mix(c,vec3(.95,.82,.80),smoothstep(.62,.95,b2)*.45); vec2 gp=vec2(u*2.6,s*1.6),gi=floor(gp),gf=fract(gp)-.5; float g=h21(gi); brilho=step(.965,g)*smoothstep(.30,.0,length(gf*vec2(1.,.55)))*1.1; molhado=.6; return c*(.75+.4*n); }
      if(t==1){ float o=sin(s*1.5+u*.35+n*5.+sin(u*.3)*2.); vec3 c=mix(vec3(.62,.24,.20),vec3(.96,.55,.32),.5+.35*o+.2*n); molhado=.38; return c*(.8+.05*vH); }
      if(t==2){ float b; celula(vec2(u,s)*.32+n*.6,b); float ca=pow(1.-smoothstep(0.,.28,b),2.); vec3 c=mix(vec3(.05,.30,.38),vec3(.22,.60,.58),n); brilho=ca*.30; molhado=.45; return c; }
      if(t==3){ float tr=1.-smoothstep(uLarg-.6,uLarg+.9,au+n*.8); float sulco=smoothstep(.35,.0,abs(au-2.1)); vec3 terra=mix(vec3(.34,.20,.13),vec3(.50,.31,.19),n)-sulco*.10; float fil=.5+.5*sin(u*1.9); vec3 mato=mix(vec3(.24,.34,.10),vec3(.70,.62,.20),fil*.6+n*.4); molhado=.55*tr; return mix(mato,terra,tr); }
      if(t==4){ float b; float a=celula(vec2(u,s)*.17,b); float f=1.-smoothstep(.02,.09,b); vec3 c=mix(vec3(.22,.13,.45),vec3(.48,.32,.72),n*.6+a*.4); brilho=f*.55; molhado=.5; return mix(c,vec3(.25,.85,.80),f); }
      if(t==5){ float b; float a=celula(vec2(u*.32,s*.24),b); float f=1.-smoothstep(.0,.16,b); vec3 c=mix(vec3(.62,.95,.62),vec3(.06,.42,.36),smoothstep(0.,.75,a)); molhado=.6; brilho=f*.12; return mix(c,vec3(.03,.26,.26),f*.7)*(.8+.35*sin(s*.09+uTempo*1.2)*.5+.1); }
      if(t==6){ float f=ruido(vec2(u*2.6+sin(s*.12)*.8,s*.16)); vec3 c=mix(vec3(.36,.03,.09),vec3(.86,.20,.22),f); float p=pow(.5+.5*sin(s*.075-uTempo*2.6),6.); brilho=p*.16*(1.-uCalmo); float an=smoothstep(.86,1.,sin(s*.42)); molhado=.65; return mix(c,vec3(1.,.55,.45),an*.35); }
      float v=ruido(vec2(u*.4+s*.02,s*.05)); vec3 c=mix(vec3(.02,.12,.15),vec3(.10,.38,.38),v); float r=pow(.5+.5*sin(u*.52+s*.045),24.); vec2 q=vec2(u*1.1,s*.5),qi=floor(q),qf=fract(q)-.5; float e=h21(qi+3.); float es=step(.90,e)*smoothstep(.16,.0,length(qf*vec2(1.,2.)))*(.6+.4*sin(uTempo+e*50.)); float rot=smoothstep(.0,.6,sin(s*.0196+.6))*step(abs(abs(u)-15.),6.); vec3 papel=vec3(.86,.80,.64)*(.8+.2*ruido(vec2(u*3.,s*3.))); float linha=step(.62,fract(u*.55))*step(.25,ruido(vec2(s*.9,floor(u*.55)*7.))); papel=mix(papel,vec3(.28,.26,.36),linha*.8*step(abs(abs(u)-15.),5.)); brilho=(r*.42+es*1.3)*(1.-rot); molhado=mix(.85,.12,rot); return mix(c,papel,rot*.9); }
    void main(){
      float u=vP.x,d=vP.y,s=vP.z,au=abs(u);
      float b=s-uFr; float serra=(ruido(vec2(u*.9,2.))-.5)*5.*smoothstep(0.,8.,au);
      if(b>${VAO[0].toFixed(1)}+min(serra,0.)&&b<${(VAO[1] - 16).toFixed(1)}+serra) discard;
      int t=uA; float iri=0.;
      if(b>0.){ float n=ruido(vec2(u,s)*.22)*.7+ruido(vec2(u,s)*.9)*.3; float q=uT*1.3-.15; if(n<q) t=uB; iri=smoothstep(.12,0.,abs(n-q))*step(.001,uT)*step(uT,.999); }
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
      c=mix(c,.55+.45*cos(vec3(0.,2.1,4.2)+s*.12+u*.2+uTempo),iri*.8);
      float fog=1.-exp(-pow(max(d,0.)*.0078,2.)); c=mix(c,uHoriz,fog*.97);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const p = new THREE.Mesh(g, m); p.frustumCulled = false; return p;
}
