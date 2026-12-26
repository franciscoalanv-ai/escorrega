// Cacos: o que sobra no ar quando um vidro ou uma parede estoura.
// Um único desenho para todos. A conta do voo mora no shader (posição = saída + velocidade * tempo - queda), então nada sobe para a placa a cada quadro:
// só na hora do estouro. A curva da pista é a mesma DOBRA de glsl.js.
// const c = criarCacos(U); cena.add(c.o); c.estoura({ u, s, h, larg, alt, cores, tipo, vel }); a cada quadro: c.passo(dt, J.S)
// u, s: centro na pista. h: altura do CENTRO do que quebrou, contada do chão do lugar. vel: velocidade da bacia em m/s.
import * as THREE from 'three';
import { UTIL, DOBRA, CEU_COR } from './glsl.js';
const N = 260, VIDA = 1.6, { PI, random, floor, min, max } = Math, al = (a, b) => a + (b - a) * random();
// quantos, tamanho [de, até] do lado maior, espessura, quanto tomba no ar, peso, se é triângulo, brilho
const TIPO = {
  vidro: { n: 120, tam: [.22, 1.15], fino: [.03, .05], gira: 9, peso: 15, tri: 1, tp: 0 },
  pedra: { n: 80, tam: [.35, 1.35], fino: [.6, .95], gira: 5, peso: 20, tri: 0, tp: 1 },
  madeira: { n: 90, tam: [.7, 2.4], fino: [.10, .2], gira: 7, peso: 17, tri: .3, tp: 2 },
  papel: { n: 90, tam: [.4, 1.3], fino: [.012, .02], gira: 6, peso: 6, tri: .4, tp: 3 },
};
// o nome do par (moldura_/tampa_) também serve de tipo
const APELIDO = { piramide: 'pedra', tijolo: 'pedra', basalto: 'pedra', nave: 'pedra', pele: 'papel' };
export function criarCacos(U) {
  const caixa = new THREE.BoxGeometry(1, 1, 1), g = new THREE.InstancedBufferGeometry(); g.index = caixa.index; g.setAttribute('position', caixa.attributes.position); g.setAttribute('normal', caixa.attributes.normal);
  const faz = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const aP = faz('iP', 4), aV = faz('iV', 4), aG = faz('iG', 4), aT = faz('iT', 4), aC = faz('iC', 4), todos = [aP, aV, aG, aT, aC]; aP.array.fill(-99); g.instanceCount = N;
  const uRel = { value: 0 };
  const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { ...U, uRelogio: uRel },
    vertexShader: UTIL + DOBRA + /* glsl */`uniform float uRelogio; attribute vec4 iP,iV,iG,iT,iC; varying vec3 vW,vC; varying float vTp,vA,vL,vD;
    vec3 roda(vec3 p,vec3 e,float a){ float c=cos(a),s=sin(a); return p*c+cross(e,p)*s+e*dot(e,p)*(1.-c); }
    void main(){ float t=uRelogio-iP.w; if(t<0.||t>${VIDA.toFixed(2)}){ gl_Position=vec4(2.,2.,2.,1.); return; }
      float tp=floor(iC.a), tri=step(.5,fract(iC.a)*2.); vec3 p=position; p.x=mix(p.x,p.x*step(p.y,0.)+iT.w*step(0.,p.y),tri); p*=iT.xyz; // o triângulo junta duas quinas da caixa numa só
      float fim=smoothstep(${VIDA.toFixed(2)},${(VIDA - .45).toFixed(2)},t); p*=.25+.75*fim;
      float solta=tp>2.5?1.-exp(-t*2.2):t; vec3 v=iV.xyz; vec3 o=iP.xyz+vec3(v.x*(tp>2.5?solta*.55:t),v.y*t-.5*iV.w*t*t,v.z*(tp>2.5?solta*.6+t*.35:t)); if(tp>2.5) o.x+=sin(t*7.+iG.w*9.)*.35;
      float gi=t; if(o.y<.10){ // bateu no chão: quica uma vez, arrasta e para de girar tanto
        float tb=(v.y+sqrt(max(v.y*v.y+2.*iV.w*(iP.y-.10),0.)))/iV.w, r=t-tb, vy=(iV.w*tb-v.y)*(tp<.5?.30:.22); o.y=max(.10,.10+vy*r-.5*iV.w*r*r); o.z=iP.z+v.z*(tb+r*.55); o.x=iP.x+v.x*(tb+r*.6); gi=tb+r*.6; }
      p=roda(p,normalize(iG.xyz),iG.w+length(iG.xyz)*gi); float d=o.z+p.z-uS; vec3 w=dobra(vec3(o.x+p.x,o.y+p.y,d)); vW=w; vC=iC.rgb; vTp=tp; vA=fim*smoothstep(-7.,-3.5,d); vL=position.y+.5; vD=d; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: UTIL + CEU_COR + /* glsl */`varying vec3 vW,vC; varying float vTp,vA,vL,vD; uniform float uNoite;
    void main(){ pal(0.); vec3 N=normalize(cross(dFdx(vW),dFdy(vW))),V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N; float l=smoothstep(-.35,1.,dot(N,normalize(vec3(-.42,.78,.46)))), fr=pow(1.-abs(dot(N,V)),3.); vec3 R=reflect(-V,N), c; float a=vA;
      if(vTp<.5){ float g=pow(max(dot(R,normalize(vec3(-.3,.62,.72))),0.),10.)+pow(max(dot(R,normalize(vec3(.5,.3,.8))),0.),26.); c=vC*(.42+.55*l)*(gL*.6+.4)+corCeu(R.y*.8+.15)*(.22+.5*fr)+vec3(.85,1.,.97)*g*1.5; a*=clamp(.50+fr*.5+g*.8,0.,1.); }
      else { c=vC*(mix(gH*.34+.10,gM*.45+.34,.5+.5*N.y)*.8+gL*l*.85); if(vTp>2.5) c+=vC*gL*.16; }
      c=mix(c,nevoa(-V),(1.-exp(-pow(max(vD,0.)*.0098,1.8)))*.8); gl_FragColor=vec4(tom(c),a);
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 70; let k = 0, ate = -1; const cor = new THREE.Color();
  return { o,
    estoura({ u = 0, s = 0, h = 1.5, larg = 3.4, alt = 3, cores = ['#8ff0e4', '#d8fffa'], tipo = 'vidro', vel = 20 } = {}) {
      const T = TIPO[tipo] || TIPO[APELIDO[tipo]] || TIPO.vidro, area = larg * alt, n = min(N, Math.round(T.n * min(1.8, max(.42, Math.sqrt(area / 40))))), por = min(1.5, max(.62, Math.sqrt(area / n) * 1.25)), y0 = h + U.uAlt.value;
      // uma grade sacudida cobre o vão inteiro: o olho lê a forma do que quebrou antes de ela se desfazer
      const col = Math.ceil(Math.sqrt(n * larg / alt)), lin = Math.ceil(n / col);
      for (let q = 0; q < n; q++) { const i = k = (k + 1) % N, a = ((q % col) + random()) / col - .5, b = (floor(q / col) + random()) / lin - .5, x = a * larg, y = b * alt, r = Math.hypot(x / (larg / 2), y / (alt / 2)), forca = 1.25 - .5 * min(1, r), t = al(...T.tam) * (random() < .16 ? 1.35 : 1) * por, f = al(...T.fino);
        aP.setXYZW(i, u + x, y0 + y, s + al(-.2, .3), uRel.value - random() * .02);
        aV.setXYZW(i, x * al(.7, 1.6) + al(-3, 3), y * al(.5, 1.5) + al(.5, 5.5) * (tipo === 'papel' ? .7 : 1), vel * al(.45, 1.12) * forca + al(2, 9), T.peso * al(.85, 1.15));
        aG.setXYZW(i, al(-1, 1) * T.gira, al(-1, 1) * T.gira, al(-1, 1) * T.gira, random() * 6.28);
        if (tipo === 'madeira') aT.setXYZW(i, t * al(.10, .24), t, t * al(.06, .12), al(-.5, .5)); else if (tipo === 'pedra') aT.setXYZW(i, t, t * f, t * al(.55, .95), 0); else aT.setXYZW(i, t * al(.45, 1), t, max(.02, t * f), al(-.6, .6));
        cor.set(cores[random() * cores.length | 0]).multiplyScalar(al(.85, 1.12)); aC.setXYZW(i, cor.r, cor.g, cor.b, T.tp + (random() < T.tri ? .3 : .1)); }
      for (const a of todos) a.needsUpdate = true; ate = uRel.value + VIDA; o.visible = true; },
    passo(dt) { if (!o.visible) return; uRel.value += dt; if (uRel.value > ate) { o.visible = false; uRel.value = 0; ate = -1; for (let i = 0; i < N; i++) aP.setW(i, -99); aP.needsUpdate = true; } },
    limpa() { ate = -1; if (o.visible) this.passo(0); } };
}
