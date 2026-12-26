// O meio-fio que acompanha a pista em todos os lugares: separa onde se corre de onde só se olha.
import * as THREE from 'three';
import { UTIL, DOBRA, RELEVO, ONDA, CEU_COR } from './glsl.js';
const PERFIL = [[.42, 0, -1, .1], [.44, .20, -.9, .5], [.52, .28, -.3, 1], [.78, .28, .3, 1], [.88, .20, .9, .5], [.92, 0, 1, .1]], N = 96, P = 1.9;
export function criarMeioFio(U) {
  const v = [], n = [], id = []; let b = 0;
  for (const l of [-1, 1]) { for (let j = 0; j <= N; j++) for (const [x, y, nx, ny] of PERFIL) { v.push(l * x, y, j * P - 14); n.push(l * nx, ny, l); } for (let j = 0; j < N; j++) for (let i = 0; i < PERFIL.length - 1; i++) { const a = b + j * PERFIL.length + i; id.push(a, a + 1, a + PERFIL.length, a + PERFIL.length, a + 1, a + PERFIL.length + 1); } b += (N + 1) * PERFIL.length; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(id);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U,
    vertexShader: UTIL + DOBRA + RELEVO + ONDA + 'varying vec3 vN,vW,vP; void main(){ float d=position.z-mod(uS,1.9), l=normal.z, u=l*uLarg+position.x, s=uS+d; vP=vec3(position.x*l,position.y,s); vN=normalize(vec3(normal.xy,0.)); vec3 w=dobra(vec3(u,position.y+ergue(u,s),d)); vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: UTIL + ONDA + CEU_COR + `uniform vec2 uVao; uniform float uFr,uPre,uLarg,uBatida; uniform int uFimSeg; varying vec3 vN,vW,vP;
    void main(){ float b=vP.z-uFr; if(uFimSeg==0&&uVao.y>0.&&b>uVao.x&&b<uVao.y) discard; float fo=uImp.z<0.?-1.:frente(0.,vP.z); pal(fo>0.?1.:uPre*.38);
      vec3 V=normalize(cameraPosition-vW),N=normalize(vN); float z=vP.z/1.9,i=floor(z),f=fract(z); float n=ruido(vP.zx*5.); vec3 c=mix(vec3(.80,.52,.24),vec3(.95,.72,.40),h11(i)*.7+.3*n); c*=.80+.25*n; c*=mix(.42,1.,smoothstep(0.,.035,f)*smoothstep(1.,.965,f));
      float l=.42+.50*max(dot(N,normalize(vec3(-.42,.78,.46))),0.)+.45*gS*max(dot(N,normalize(vec3(SOL.x,.42,SOL.z))),0.); c*=amb_(N,5.)*.7+mix(vec3(.85),gL,.6)*l*.72; c+=amb_(reflect(-V,N),2.6)*(.05+.5*pow(1.-max(dot(N,V),0.),5.)); c+=vec3(1.,.62,.22)*smoothstep(.20,.28,vP.y)*.20; c+=gL*vec3(1.,.72,.40)*pow(1.-max(dot(N,V),0.),3.)*.28;
      float d=length(vW-cameraPosition); float fog=1.-exp(-pow(d*.0098,1.8)); gl_FragColor=vec4(tom(mix(c,nevoa(-V),fog*.95)),1.);
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 700; return o;
}
