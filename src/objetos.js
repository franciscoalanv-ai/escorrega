import * as THREE from 'three';
import { UTIL, DOBRA, RELEVO, ONDA, CEU_COR } from './glsl.js';
import { malhaPar, molde } from './moldes.js';
import { malhaArco } from './formas.js';
const COMUM = CEU_COR + `uniform float uNoite,uPre;`;
const PINTA = /* glsl */`
vec3 baixoG(){ return gH*.22; }
// c: cor, bri: 0 fosco a 1 espelhado, met: metal, fo: folha (deixa o sol passar)
vec3 pinta(vec3 c,vec3 N,vec3 V,float brilho,float alt,float d,float bri,float met,float fo){
  vec3 K=normalize(vec3(-.42,.78,.46)), S=normalize(vec3(SOL.x*1.6,.50,SOL.z*.75)); float ro=clamp(mix(.94,.16,bri),.12,1.), nk=dot(N,K), ns=max(dot(N,S),0.), nv=max(dot(N,V),.001), ao=mix(.34,1.,smoothstep(-.15,1.7,alt));
  vec3 al=mix(c,c*c*1.25,.34), F0=mix(vec3(.04),al,met), di=al*(1.-met), so=gL*vec3(1.,.80,.52)*gS;
  // luz do ambiente (o céu do lugar), luz principal e sol de frente
  vec3 E=amb_(N,5.); float w=smoothstep(-.35,1.,nk); vec3 q=di*(E*.66+baixoG()*max(-N.y*.5+.35,0.)+gL*w*w*1.42+so*ns*2.3)*ao;
  vec3 R=reflect(-V,N); vec2 vo=volta(ro,nv); vec3 es=amb_(R,ro*5.)*(F0*vo.x+vo.y)*mix(ao,1.,.35)*(1.+met*.5); vec3 Fk=F0+(1.-F0)*pow(1.-max(dot(V,normalize(V+K)),0.),5.);
  es+=Fk*ggx(N,V,K,ro)*max(nk,0.)*gL*1.5*ao+(F0+.10)*ggx(N,V,S,ro)*ns*so*3.2*ao; q+=es;
  if(fo>0.){ float tr=pow(max(dot(-V,SOL),0.),3.)*gS*1.5+.10; q+=c*vec3(1.25,1.12,.45)*gL*tr*fo*.85; }
  float fr=pow(1.-nv,4.); q+=mix(gH,gL,.5)*fr*(.07+.34*gS)*(1.-bri*.5)*ao; q=mix(q,c*mix(1.7,3.4,uNoite)+.05,brilho*mix(.65,1.,uNoite));
  float f=1.-exp(-pow(max(d,0.)*(.0092+.0030*exp(-max(alt,0.)*.16)),1.8)); return mix(q,nevoa(-V),f*.96*(1.-brilho*uNoite*.45)); }
vec3 pinta(vec3 c,vec3 N,vec3 V,float brilho,float alt,float d){ return pinta(c,N,V,brilho,alt,d,.55,0.,0.); }`;
const TEXTURA = /* glsl */`
uniform highp sampler2DArray uMat; const float ESC[15]=float[15](.5,.42,.40,.34,.22,.30,1.1,.33,.6,.55,.5,.4,.6,.35,.45);
vec4 materia(float mt,vec3 L,vec3 n){ vec3 a=abs(n); vec2 uv=mt>14.5?L.xy:(a.y>max(a.x,a.z)?L.xz:a.x>a.z?L.zy:L.xy)*ESC[int(mt)]; return texture(uMat,vec3(uv,mt)); }
vec3 relevoN(vec3 N,vec2 g,float f){ vec3 T=normalize(cross(vec3(.02,1.,.03),N)),B=cross(N,T); return normalize(N+(T*(g.x-.5)+B*(g.y-.5))*f); }`;
// Quem voa ou nada: [batida de asa, balanço do rabo, raio da volta, velocidade, olha para x]
const VOO = { livro_voa: [6, 0, 5, 3.4], pagina_voa: [3, 0, 4, 2], ibis: [6, 0, 10, 5], alma_ba: [7, 0, 7, 3], fagulha: [0, 0, 2, .8], longe_lobos: [0, 0, 8, 5, 1], longe_ovelhas: [0, 0, 5, .7, 1], longe_camelos: [0, 0, 9, 1.4, 1], longe_cervos: [0, 0, 7, 3, 1], longe_baleia: [0, 0, 11, 2.6, 1], corvo_voa: [6, 0, 12, 7], pomba: [11, 0, 8, 6], folha_luz: [0, 0, 3, 1.2], faisca_ouro: [0, 0, 4, 1], pena: [0, 0, 3, 1.1], alma_gelo: [0, .6, 6, 2], alma_luz: [0, .6, 6, 2.2], abelha: [38, 0, 4, 4], mosca_fruta: [40, 0, 3, 4], gaivota: [7, 0, 11, 6], pombo: [13, 0, 7, 7], passaro: [12, 0, 9, 8], urubu: [2.2, 0, 17, 5], arara: [8, 0, 10, 6], borboleta: [15, 0, 3, 2.4], morcego: [16, 0, 6, 7], mosquito: [40, 0, 3, 5], peixe_voador: [18, 1, 9, 9, 1], peixe: [0, 1, 7, 3.4, 1], peixe_listrado: [0, 1, 6, 3, 1], camarao: [0, .7, 5, 3, -1], peixe_abissal: [0, .3, 8, 2], agua_viva: [0, 0, 3, .8], hemacia: [0, 0, 3, 5] };
// Quem balança com o vento, com a água ou com a passagem da bacia
const VENTO = { lustre_velas: .5, sinos_teto: 1.7, sino_enorme: 2, lustre_livros: 0, papiro: 1.1, palmeira_nilo: .18, cipreste: .22, faluca: .1, balanca_gigante: .12, cobra_pe: .3, serpente_duat: .25, asas_teto: 0, remo_sol: 2.2, capim_ar_falcao: .1, capim_martelo: .5, capim_teto_escudos: .3, coluna_fogo: .5, alga_fita: 3, flores_altas: 1.2, capim_noite: 8, macieira: .25, palmeira_noite: .5, onda_cheia: .8, tenda: .1, fogueira_longa: 1.4, braseiro_anao: .8, tocha_areia: .5, fogueira_pastor: .8, chama_alta: 2.4, corrente_gigante: .10, capim_sinos: .55, capim_pingentes: 0, velas_beira: .2, castical_alto: .05, asfodelo: 1.6, fio_cipo: .5, varal_apagado: .5, arvore_ruina: .12, serpente: .25, bandeirinhas: .9, rede_varal: .12, mobile_estrela: .15, cordao_bandeira: 1.2, carnauba: .12, tufo_grama: .12, tufo_sombra: .1, trevo: .5, margarida: .1, estame: .4, fio_teia: .2, varal_festa: .5, dente_leao: 2, baloes_vendedor: .8, baloes_presos: 1.4, aranha_borracha: .25, coqueiro: .8, arvore_rua: .5, arvore_alta: .22, samambaia: 2.6, capim: 9, capim_seco: 9, alga: 3.4, coral_leque: 1, guarda_sol: .5, pinheiro_neve: .4, fio_cabelo: 1.1, pelo: 3, vilo: 3, flagelo: 3, cipo: .35, varal_luz: .5, placa_oferta: 1.5, pipa: 1.2, bandeira_lua: .5, labareda: 1.6, microfone: .2, jangada: .3 };
const folhuda = g => { const a = g.attributes.aF; if (a.folha !== undefined) return a.folha; const v = a.array, p = a.itemSize; for (let i = 2; i < v.length; i += p) if (v[i] > 14.5) return a.folha = true; return a.folha = false; };
export function lote(U, a, b, itens, { ouro = 0, giro = 0, boia = 0, fixo = 0, chao = 0, som = 1, perigo = 0 } = {}) {
  const vo = boia && VOO[b], g = malhaPar(a, b), n = itens.length, P = new Float32Array(n * 4), E = new Float32Array(n * 4);
  itens.forEach((o, i) => { P.set([o.u, o.h || 0, o.s, o.r ?? Math.random() * 6.28], i * 4); E.set([o.e || 1, o.ey || o.e || 1, o.c ?? Math.random(), o.on ?? 1], i * 4); });
  const ai = new THREE.InstancedBufferAttribute(P, 4), ae = new THREE.InstancedBufferAttribute(E, 4); g.setAttribute('iP', ai); g.setAttribute('iE', ae); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uM: { value: 1 }, uOuro: { value: ouro }, uGiro: { value: giro }, uBoia: { value: boia }, uVoo: { value: new THREE.Vector4(...(vo || [0, 0, 0, 0])) }, uOlhaX: { value: vo?.[4] || 0 }, uVento: { value: VENTO[b] || 0 }, uPasso: { value: +(b === 'pessoa_andando') }, uChao: { value: chao }, uPer: { value: perigo } },
    vertexShader: UTIL + DOBRA + RELEVO + ONDA + /* glsl */`
    attribute vec3 pos2,nor2,aL,aF; attribute vec4 iP,iE,cA,cB,aN; uniform float uM,uGiro,uBoia,uChao,uVento,uVel,uPulso,uOlhaX,uPasso; uniform vec4 uVoo; varying vec3 vN,vW; varying vec4 vC; varying float vA,vD,vF,vK,vO; varying vec3 vL,vNl; varying float vM;
    vec3 tinta(vec4 c){ if(c.a>-.5) return c.rgb; vec3 t=.5+.42*cos(6.28318*(iE.z*1.7+vec3(0.,.35,.62))); return mix(c.rgb,mix(vec3(dot(t,vec3(.33))),t,.78)*vec3(.80,.78,.76),.55); }
    void main(){ float fr=uImp.z<0.?-999.:frente(iP.x,iP.z); float m=uM<0.?smoothstep(0.,16.+iE.z*8.,fr):uM; float k=sin(m*3.14159); vec3 p=mix(position,pos2,m), n=normalize(mix(normal,nor2,m)+1e-5); vC=vec4(mix(tinta(cA),tinta(cB),m),max(mix(cA.a,cB.a,m),0.)); vF=mix(aF.x,aF.y,m); vK=k;
      vL=aL+vec3(aF.z<14.5?iE.z*7.:0.,0.,0.); vNl=aN.xyz; vM=aF.z; float cru=iE.z*20.; if(uVoo.x>0.){ float x=uOlhaX>.5?abs(p.z)*1.6:abs(p.x); p.y+=sin(uTempo*uVoo.x+cru)*x*x*.42*(.55+.45*sin(uTempo*.7+cru)); p.y+=x*x*.06; } if(uVoo.y>0.) p.z+=sin(uTempo*8.+p.x*2.4+cru)*.20*uVoo.y*max(.9-p.x,0.);
      if(uPasso>.5&&p.y<1.15) p.z+=sign(p.x)*(sin(uTempo*7.5+cru)+1.)*.36*(1.15-p.y); float al=min(abs(p.y),9.); float d0=iP.z-uS; if(uVento>0.){ float v=sin(uTempo*1.6+iP.z*.12+cru)*.65+.35*sin(uTempo*3.3+cru*1.7); p.x+=v*uVento*al*al*.011; p.z+=sin(uTempo*1.2+cru)*uVento*al*al*.004; }
      p.x*=1.+.22*k*sin(p.y*3.+uTempo*4.); p*=vec3(iE.x,iE.y,iE.x)*(1.+.30*k)*iE.w;
#ifdef FIO
      if(aF.z>14.5) p=vec3(0.,-60.,0.); p+=n*(.045+clamp(iP.z-uS,0.,120.)*.0017)*iE.w;
#endif
 p.y*=1.+uPulso*(uVoo.z>0.?0.:1.); p.xz*=1.-uPulso*.4; float a=iP.w+uGiro*uTempo+k*1.2; vec2 off=vec2(0.);
      if(uVoo.z>0.){ float sd=iE.z>.5?1.:-1.; float w=sd*uTempo*uVoo.w/uVoo.z+cru; off=vec2(cos(w),sin(w)*1.7)*uVoo.z*(.7+.6*iE.z); vec2 tg=sd*vec2(-sin(w),cos(w)*1.7); a=(abs(uOlhaX)>.5?atan(-tg.y,tg.x)+(uOlhaX<0.?3.14159:0.):atan(-tg.x,-tg.y)); p.y+=(abs(uOlhaX)>.5?0.:-p.x*sd*.35); }
      float c=cos(a),s=sin(a); p.xz=mat2(c,s,-s,c)*p.xz; n.xz=mat2(c,s,-s,c)*n.xz; vA=p.y; if(uVento>0.) p.x+=sign(iP.x)*exp(-(d0-2.)*(d0-2.)*.02)*uVel*uVento*al*al*.02;
      float h=iP.y+uBoia*sin(uTempo*1.3+cru)+uChao*relevo(iP.x,iP.z)+ergue(iP.x,iP.z); if(uK>.0004) h=min(h,1.55/uK);
      float d=d0-p.z+off.y; float u=iP.x+p.x+off.x; vD=d; vO=smoothstep(-2.,2.,fr); float g=angulo(iP.x);
      vN=vec3(n.x*cos(g)-n.y*sin(g),n.x*sin(g)+n.y*cos(g),n.z); vec3 w=dobra(vec3(u,h+p.y,d)); vW=w; vec4 z=viewMatrix*vec4(w,1.);
#ifdef FIO
      z.xyz*=1.+1.7/max(length(z.xyz),1.);
#endif
      gl_Position=projectionMatrix*z; }`,
    fragmentShader: UTIL + COMUM + PINTA + TEXTURA + /* glsl */`uniform float uOuro,uPer,uChao; varying vec3 vN,vW; varying vec4 vC; varying float vA,vD,vF,vK,vO; varying vec3 vL,vNl; varying float vM;
    void main(){ pal(max(vO,uPre*.38)); vec3 V=normalize(cameraPosition-vW),N=vF>.5?normalize(cross(dFdx(vW),dFdy(vW))):normalize(vN); float mt=floor(vM+.5), alfa=1.; vec3 c;
      if(uOuro>.5){ if(dot(N,V)<0.)N=-N; vec3 R=reflect(-V,N); float l=.5+.5*dot(N,normalize(vec3(-.45,.75,.35))); float s=pow(max(dot(R,normalize(vec3(-.3,.7,.6))),0.),18.); c=vC.rgb*(amb_(R,1.4)*1.15+.22+.42*l*gL)+vC.rgb*vec3(1.,.92,.7)*s*2.6; float f=1.-exp(-pow(max(vD,0.)*.0075,2.)); c=mix(c,gH,f*.5); }
      else { vec4 x=materia(mt,vL,vNl); 
#ifdef CHEIO
        const bool fol=false;
#else
        bool fol=mt>14.5; if(fol){ alfa=clamp((x.a-.42)/max(fwidth(x.a),.02)+.5,0.,1.); if(alfa<.08) discard; if(mt>15.5&&mt<16.5&&dot(N,V)<0.) N=-N; } else
#endif
        if(dot(N,V)<0.) N=-N;
        float r=x.r*1.5; r=fol?r:mix(1.,r,1.55); vec3 k=vC.rgb*mix(max(r,.12),1.,vC.a); float bri=fol?.22:x.a, met=mt==8.?.75:0.;
        if(!fol&&vD<70.) N=relevoN(N,x.gb,3.0*smoothstep(70.,18.,vD)); if(mt==7.){ k=x.a<.5?vec3(.52,.53,.55)*r:vC.rgb*.60*r; if(vC.a>.5) k=vC.rgb*(x.a<.5?.38:.62+.42*r); }
        c=pinta(k,N,V,vC.a,vA,vD,bri,met,fol?1.:0.); if(uPer>.5){ vec3 G=normalize(vN); float q=pow(1.-abs(dot(G,V)),2.2)*smoothstep(110.,45.,vD); c=c*1.10+vec3(1.,.60,.18)*q*.55; } else if(uChao>.5){ float y=dot(c,vec3(.3,.59,.11)); c=mix(vec3(y),c,.80); c=mix(c,nevoa(-V),.05+.22*smoothstep(12.,110.,vD)); } }
      c=mix(c,mix(gL,vec3(1.),.5),vK*.30); gl_FragColor=vec4(tom(c),alfa);
      #include <colorspace_fragment>
    }` }); const fo = folhuda(g); m.alphaToCoverage = fo; if (!fo) m.defines = { ...m.defines, CHEIO: 1 };
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData = { P: ai, E: ae, m: m.uniforms.uM, fixo }; if (perigo) o.add(contorno(g, m)); if (som && !boia && !ouro && !b.startsWith('capim')) o.add(sombras(U, ai, ae, b, m.uniforms.uM, chao, perigo)); return o;
}
// O mesmo objeto, inchado e atrás dele: sobra só a linha âmbar. Se tem contorno, derruba.
function contorno(g, m) {
  const c = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: m.uniforms, defines: { FIO: 1 }, vertexShader: m.vertexShader, fragmentShader: UTIL + COMUM + `varying vec3 vW; varying float vD,vO,vM; void main(){ pal(max(vO,uPre*.38)); float p=.90+.10*sin(uTempo*4.); vec3 c=vec3(1.,.27,.03)*1.6*p; float f=1.-exp(-pow(max(vD,0.)*.0068,2.)); gl_FragColor=vec4(mix(c,gH,f*.55),1.);\n#include <colorspace_fragment>\n}` });
  const o = new THREE.Mesh(g, c); o.frustumCulled = false; o.onBeforeRender = () => {}; return o;
}
// Sombra comprida, do sol que está na frente. Sem sol, vira uma mancha no pé do objeto.
const med = {}; function tamanho(n) { if (med[n]) return med[n]; let w = 0, h = 0, d = 0; for (const q of molde(n)) for (let i = 0; i < q.p.length; i += 3) { if (q.p[i + 1] < 4) { w = Math.max(w, Math.abs(q.p[i])); d = Math.max(d, Math.abs(q.p[i + 2])); } h = Math.max(h, q.p[i + 1]); } return med[n] = [w, h, d]; }
let quad; function sombras(U, P, E, nome, uM, chao, perigo) {
  if (!quad) { quad = new THREE.BufferGeometry(); const v = [], id = []; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 2; i++) v.push(i - 1, 0, j / 4); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; id.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); quad.setIndex(id); }
  const g = new THREE.InstancedBufferGeometry(); g.userData.quad = 1; g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('iP', P); g.setAttribute('iE', E); g.instanceCount = P.count; const [w, h, d] = tamanho(nome);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uM, uFo: { value: perigo ? 1.32 : 1 }, uT3: { value: new THREE.Vector3(w, h, d) }, uChao: { value: chao } },
    vertexShader: UTIL + DOBRA + RELEVO + ONDA + CEU_COR + /* glsl */`attribute vec4 iP,iE; uniform float uM,uChao,uFo; uniform vec3 uT3; varying vec2 v; varying float a; void main(){ float fr=uImp.z<0.?-999.:frente(iP.x,iP.z); float m=uM<0.?smoothstep(8.,24.,fr):uM; pal(fr>0.?1.:0.); float c=abs(cos(iP.w)),s=abs(sin(iP.w)); float w=(uT3.x*c+uT3.z*s)*1.12+.2,z=(uT3.z*c+uT3.x*s)*1.12+.2; float l=min(uT3.y*1.9,15.)*gS; v=vec2(position.x,position.z*2.-1.);
      float y=position.z; float u=iP.x+position.x*w*iE.x-y*l*.32, q=iP.z+z-y*(z*2.+l*iE.x); a=uFo*m*iE.w*mix(.46,.52,gS)*smoothstep(170.,90.,iP.z-uS)*step(iP.y,1.3); gl_Position=projectionMatrix*viewMatrix*vec4(dobra(vec3(u,uChao*relevo(u,q)+ergue(u,q)+.05,q-uS)),1.); }`,
    fragmentShader: `varying vec2 v; varying float a; void main(){ float k=smoothstep(1.,.45,abs(v.x))*smoothstep(1.,.35,abs(v.y)); gl_FragColor=vec4(.05,.04,.11,k*a); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; return o;
}
export function arcos(U, cor, ss) { // anéis nos tubos
  const g = malhaArco(); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(ss), 1)); g.instanceCount = ss.length;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uCor: { value: new THREE.Color(cor) }, uM: { value: 1 } },
    vertexShader: UTIL + DOBRA + /* glsl */`attribute float iS; varying vec3 vN,vW; varying float vD; void main(){ float ab=smoothstep(.05,.095,uK); float u=(position.x*2.-1.)*3.14159/max(uK,.05); float f=6.28318*position.y; float r=.32*ab; vec3 p=vec3(u,.12+cos(f)*r-(1.-ab)*3.,iS-uS+sin(f)*r); vD=p.z; float g=angulo(u); vec3 q=vec3(0.,cos(f),sin(f)); vN=vec3(-q.y*sin(g),q.y*cos(g),-q.z); vec3 w=dobra(p); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: UTIL + COMUM + PINTA + `uniform float uM; uniform vec3 uCor; varying vec3 vN,vW; varying float vD; void main(){ vec3 V=normalize(cameraPosition-vW); pal(uM>.5?0.:1.); gl_FragColor=vec4(tom(pinta(uCor,normalize(vN),V,0.,1.,vD)),1.);
    #include <colorspace_fragment>
    }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData = { m: m.uniforms.uM, fixo: 1 }; return o;
}
// Chuva e neve
export function criarClima(U) {
  const n = 420, p = new Float32Array(n * 6), l = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random() * 2 - 1, Math.random(), Math.random() * 60]; p.set([...a, ...a], i * 6); l[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('l', new THREE.BufferAttribute(l, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uChuva: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: UTIL + DOBRA + `attribute float l; varying float a; void main(){ float d=mod(position.z-uS*1.0,60.)-7.; float h=mod(position.y*18.-uTempo*26.,18.)+l*1.1; vec4 v=viewMatrix*vec4(dobra(vec3(position.x*20.+l*.12,h+uAlt,d+l*.5)),1.); a=.55*smoothstep(52.,20.,d); gl_Position=projectionMatrix*v; }`, fragmentShader: `uniform float uChuva; varying float a; void main(){ gl_FragColor=vec4(.78,.84,1.,a*uChuva); }` });
  const o = new THREE.LineSegments(g, m); o.frustumCulled = false; o.visible = false; return { o, passo(v) { o.visible = v > .02; m.uniforms.uChuva.value = v; } };
}
// Poeira do mundo: passa rápido e dá velocidade.
export function criarPo(U, n) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() * 2 - 1); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random() * 110; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: UTIL + DOBRA + `uniform float uPx,uNeve; varying float vF; void main(){ float d=mod(position.z-uS,110.)-6.; float R=uK>.02?.85/uK:16.; vec3 w=dobra(vec3((position.x*24.)*(uK>.02?.0:1.)+(uK>.02?position.x*2.9/uK:0.),uAlt+.4+position.y*R+sin(uTempo+position.x*30.)*.4-uNeve*mod(uTempo*2.4,1.)*0.,d)); vec4 v=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*v; vF=smoothstep(104.,60.,d)*smoothstep(-6.,2.,d); gl_PointSize=uPx*(24.+28.*fract(position.x*91.))*(1.+uNeve*2.6)/max(-v.z,1.); }`,
    fragmentShader: `uniform vec3 uPo; varying float vF; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(uPo,smoothstep(.5,.05,r)*.5*vF); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return o;
}
export function criarGotas(U, n = 260) {
  const p = new Float32Array(n * 3), v = new Float32Array(n * 3), c = new Float32Array(n * 4), vida = new Float32Array(n); let k = 0;
  const g = new THREE.BufferGeometry(), ap = new THREE.BufferAttribute(p, 3), ac = new THREE.BufferAttribute(c, 4); g.setAttribute('position', ap); g.setAttribute('cor', ac);
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: UTIL + DOBRA + `attribute vec4 cor; uniform float uPx; varying vec4 vC; void main(){ vec4 q=viewMatrix*vec4(dobra(vec3(position.x,position.y,position.z-uS)),1.); gl_Position=projectionMatrix*q; vC=cor; gl_PointSize=uPx*cor.a*62./max(-q.z,.6); }`,
    fragmentShader: `varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5); if(r>.5||vC.a<.02) discard; gl_FragColor=vec4(vC.rgb,smoothstep(.5,.2,r)*min(vC.a*1.4,.85)); 
    #include <colorspace_fragment>
    }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false;
  return { o, solta(u, h, s, vu, vh, vs, cor, t = .7) { const i = k = (k + 1) % n; p.set([u, h + U.uAlt.value, s], i * 3); v.set([vu, vh, vs], i * 3); c.set([cor.r, cor.g, cor.b, 1], i * 4); vida[i] = t; },
    passo(dt) { for (let i = 0; i < n; i++) if (vida[i] > 0) { vida[i] -= dt; v[i * 3 + 1] -= 13 * dt; for (let j = 0; j < 3; j++) p[i * 3 + j] += v[i * 3 + j] * dt; if (p[i * 3 + 1] < .04) { p[i * 3 + 1] = .04; v[i * 3 + 1] *= -.3; } c[i * 4 + 3] = Math.max(0, Math.min(1, vida[i] * 1.8)); } ap.needsUpdate = ac.needsUpdate = true; },
    limpa() { vida.fill(0); for (let i = 0; i < n; i++) c[i * 4 + 3] = 0; } };
}
