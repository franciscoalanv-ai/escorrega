import * as THREE from 'three';
import { UTIL, CEU_COR } from './glsl.js';
export function criarCeu(U) {
  const m = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=gl_Position.w*.99999; }`,
    fragmentShader: UTIL + CEU_COR + /* glsl */`
    uniform float uP[14],uP2[14]; uniform float uCort,uPre; varying vec3 vD; float P[14];
    const float SOLF=7.;
    float fb(vec2 p){ return ruido(p)*.55+ruido(p*2.1+3.7)*.29+ruido(p*4.3+9.1)*.16; }
    float estrelas(vec3 d){ vec2 p=vec2(atan(d.x,-d.z)*26.,asin(clamp(d.y,-1.,1.))*26.); vec2 i=floor(p),f=fract(p)-.5; float h=h21(i);
      vec2 o=(vec2(h21(i+7.),h21(i+13.))-.5)*.6; float r=length(f-o); return step(.72,h)*smoothstep(.09*h,.0,r)*(.65+.35*sin(uTempo*.8+h*40.)); }
    vec4 planeta(vec3 d,vec3 c,float R,vec3 c1,vec3 c2){ vec3 x=normalize(cross(vec3(0,1,0),c)),y=cross(c,x); vec2 q=vec2(dot(d,x),dot(d,y))/R; if(dot(d,c)<0.) return vec4(0.);
      float r=length(q); if(r>1.) return vec4(c2*exp(-(r-1.)*9.)*.35,0.); vec3 n=vec3(q,sqrt(1.-r*r)); float l=clamp(dot(n,normalize(vec3(-.7,.5,.35))),0.,1.);
      float f=ruido(vec2(q.x*2.+n.z,(q.y+q.x*.25)*9.)); vec3 k=pow(mix(c1,c2,f),vec3(1.7)); return vec4(k*(.05+l*1.15)+c2*pow(1.-n.z,3.)*.5*l,smoothstep(1.,.985,r)); }
    void main(){
      vec3 d=normalize(vD); float yb=mix(1.12,-.10,uCort)+(uCort>0.?(ruido(vec2(atan(d.x,-d.z)*5.,uTempo*.6))-.5)*.10:0.); float novo=uCort>0.?step(yb,d.y):0.; for(int i=0;i<14;i++) P[i]=mix(uP[i],uP2[i],novo); pal(max(novo,uPre*.38)); vec3 c=corCeu(d.y);
      float fora=P[0]+P[7]*.8, noite=fora+P[4]*.9+P[8]+P[9]+P[10]+P[12]+P[13];
      if(noite>.01) c+=vec3(.9,.95,1.)*estrelas(d)*noite*smoothstep(-.1,.3,d.y);
      if(fora>.01){ vec3 C=normalize(vec3(.42,.40,-.82)); vec4 p=planeta(d,C,.30,vec3(.55,.27,.35),vec3(1.,.72,.52));
        vec3 x=normalize(cross(vec3(.35,1,0),C)),y=cross(C,x); vec2 q=vec2(dot(d,x),dot(d,y)*3.6)/.30; float r=length(q);
        float an=smoothstep(1.35,1.42,r)*smoothstep(2.25,2.15,r)*(.35+.65*ruido(vec2(r*22.,1.)))*step(0.,dot(d,C));
        c=mix(c,p.rgb,p.a*fora)+p.rgb*(1.-p.a)*fora; float frente=step(q.y,0.); c=mix(c,vec3(.86,.78,.92),an*.75*fora*max(frente,1.-p.a)); }
      if(P[1]>.01){ vec3 C=normalize(vec3(-.25,.17,-1.)); float a=dot(d,C); c+=vec3(1.,.62,.35)*(pow(max(a,0.),220.)*.9+pow(max(a,0.),14.)*.35)*P[1]; c=mix(c,vec3(1.,.93,.78)*SOLF,smoothstep(.9925,.9935,a)*P[1]);
        float r=length(vec2(d.x+.15,(d.y+.55)*.9)); float an=smoothstep(1.03,1.05,r)*smoothstep(1.17,1.14,r)*(.4+.6*ruido(vec2(r*90.,2.))); c=mix(c,vec3(1.,.86,.78),an*.45*P[1]*step(0.,-d.z)); }
      if(P[2]>.01){ float a=atan(d.x,d.y+.25); float r=ruido(vec2(a*7.+uTempo*.12,1.))*ruido(vec2(a*15.-uTempo*.09,5.)); c+=vec3(.55,.95,.85)*r*smoothstep(-.05,.9,d.y)*1.1*P[2]; }
      float dia=P[3]+P[11]; if(dia>.01){ vec3 C=normalize(vec3(.32,.13,-1.)); float a=max(dot(d,C),0.); c+=vec3(1.,.66,.32)*(pow(a,60.)*.6+pow(a,8.)*.28)*dia; c=mix(c,vec3(1.,.95,.80)*SOLF,smoothstep(.9950,.9965,a)*dia);
        vec2 q=vec2(d.x,1.)/(abs(d.y)+.17); q.x*=.8; q+=uTempo*.012; float n=fb(q*1.05),n2=fb(q*1.05+vec2(.16,.10)); float de=smoothstep(.45,.62,n); float lz=clamp(.46+(n-n2)*5.2,0.,1.); vec3 nu=mix(mix(gM,gT,.55)*.62+.06,mix(gL,vec3(1.,.95,.88),.6)*1.10,lz); nu+=vec3(1.,.72,.42)*pow(a,10.)*.45*(1.-de*.6); c=mix(c,nu,de*.88*smoothstep(.015,.17,d.y)*dia); }
      if(P[4]>.01){ vec4 p=planeta(d,normalize(vec3(-.5,.42,-.8)),.16,vec3(.25,.75,.75),vec3(.75,1.,.9)); c=mix(c,p.rgb,p.a*P[4])+p.rgb*(1.-p.a)*P[4]; p=planeta(d,normalize(vec3(.35,.25,-1.)),.055,vec3(1.,.5,.6),vec3(1.,.8,.7)); c=mix(c,p.rgb,p.a*P[4])+p.rgb*(1.-p.a)*P[4];
        float au=ruido(vec2(d.x*3.+uTempo*.08,d.y*1.5)); c+=mix(vec3(.1,.7,.6),vec3(.7,.2,.7),d.x*.5+.5)*pow(au,2.)*smoothstep(.05,.4,d.y)*smoothstep(1.,.5,d.y)*.6*P[4]; }
      if(P[8]>.01){ vec3 C=normalize(vec3(.12,.36,-1.)); vec3 X=normalize(cross(vec3(.25,1,0),C)),Y=cross(C,X); vec2 q=vec2(dot(d,X),dot(d,Y))/.15; float r=length(q),fr=step(0.,dot(d,C)); float len=exp(-abs(r-1.18)*7.); vec2 qd=vec2(q.x,q.y*4.6); float rd=length(qd); float an=smoothstep(1.35,1.6,rd)*smoothstep(3.4,1.7,rd)*(.45+.55*ruido(vec2(rd*9.,atan(qd.y,qd.x)*3.+uTempo*.6)));
        vec3 fogo=mix(vec3(1.,.45,.75),vec3(1.,.92,.95),len); c=mix(c,vec3(0.),smoothstep(1.06,1.,r)*P[8]*fr); c+=fogo*(len*.9*step(1.,r)+an*(q.y<0.||r>1.?1.:0.)*1.1)*P[8]*fr; }
      if(P[6]>.01&&d.y>.02){ vec2 q=d.xz/d.y; vec2 l=abs(fract(vec2(q.x*.42,q.y*.30-uS*.0))-.5); float p=smoothstep(.30,.27,l.x)*smoothstep(.42,.39,l.y)*step(abs(q.x),4.4); float vi=smoothstep(.02,.10,d.y); c=mix(c,vec3(1.,1.,.98)*1.12,p*.85*P[6]*vi); float gr=smoothstep(.47,.49,max(l.x,l.y)); c*=1.-gr*.10*P[6]*vi; }
      if(P[9]>.01){ vec3 C=normalize(vec3(-.36,.40,-.84)); vec4 p=planeta(d,C,.17,vec3(.10,.34,.86),vec3(.95,.98,1.)); c=mix(c,p.rgb*1.25,p.a*P[9])+p.rgb*(1.-p.a)*P[9]; }
      if(P[10]>.01){ vec4 p=planeta(d,normalize(vec3(-.30,.36,-1.)),.115,vec3(.80,.82,.92),vec3(1.,.98,.92)); c=mix(c,p.rgb*1.15,p.a*P[10])+p.rgb*(1.-p.a)*P[10]; }
      if(P[13]>.01){ vec3 C=normalize(vec3(.05,.40,-1.)),X=normalize(cross(vec3(0,1,0),C)),Y=cross(C,X); vec2 q=vec2(dot(d,X),dot(d,Y)); float r=length(q),k=step(0.,dot(d,C)),pu=.92+.08*sin(uTempo*1.3); vec2 a=abs(q); float ra=exp(-a.x*150.)*exp(-a.y*(q.y<0.?4.6:8.5))+exp(-a.y*150.)*exp(-a.x*10.); vec2 g=abs(vec2(q.x+q.y,q.x-q.y))*.7071; ra+=(exp(-g.x*170.)*exp(-g.y*19.)+exp(-g.y*170.)*exp(-g.x*19.))*.7; c+=(vec3(1.,.93,.74)*(ra*pu+smoothstep(.040,.018,r)*1.2)+vec3(1.,.78,.42)*(exp(-r*15.)*.62+exp(-r*4.5)*.22)*pu)*P[13]*k; }
      if(P[11]>.01){ float r=length(vec2(d.x*.8-.1,d.y+.12))/max(-d.z,.2); float b=smoothstep(.50,.53,r)*smoothstep(.72,.69,r); vec3 a=.55+.45*cos(6.28*((r-.5)*3.6+vec3(0.,.33,.67))+.3); c=mix(c,a*1.15,b*.5*P[11]*step(0.,-d.z)); }
      if(uCort>0.&&uCort<1.){ float e=d.y-yb; c=mix(c,vec3(1.),exp(-abs(e)*46.)*.85*(1.-uCalmo*.5)); c*=1.-.85*smoothstep(.006,.002,abs(e+.016)); }
      c=tom(c); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), m); s.frustumCulled = false; s.renderOrder = 900; /* por último: só pinta onde nada cobriu */ return s;
}

// Imagem de ambiente em HDR: o próprio céu do lugar, com o sol muito mais claro que o branco, filmado para os seis lados.
// Os tamanhos menores da textura servem de céu borrado: quanto mais áspero o material, menor o tamanho lido.
export function criarAmbiente(R, ceu, saida) {
  const alvo = new THREE.WebGLCubeRenderTarget(64, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }), cubo = new THREE.CubeCamera(.1, 50, alvo), cena = new THREE.Scene(); cena.add(new THREE.Mesh(ceu.geometry, ceu.material)); cena.children[0].frustumCulled = false; let t = 0, ant = '';
  return { passo(mudando, chave) { if (saida.value && --t > 0 && chave === ant) return; ant = chave; t = mudando ? 5 : 70; const a = R.info.autoReset; R.info.autoReset = false; cubo.update(R, cena); R.info.autoReset = a; saida.value = alvo.texture; } };
}
