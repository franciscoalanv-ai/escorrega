export const UTIL = /* glsl */`
precision highp float;
uniform float uS, uT, uK, uTempo; uniform vec4 uFase; uniform float uCalmo;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
uniform highp sampler2D uRui; // sorteios já prontos numa textura: uma leitura no lugar de quatro contas
float ruido(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(uRui,(i+f+.5)/256.,0.).r; }
float sorte(vec2 i){ return texelFetch(uRui,ivec2(mod(i,256.)),0).r; }
`;
// A mesma conta existe em JS (jogo.js), para a pessoa e a câmera.
export const DOBRA = /* glsl */`
uniform float uAlt;
vec2 caminho(float d){
  float a=sin(.021*d+uFase.x)-sin(uFase.x)-.021*d*cos(uFase.x);
  float b=sin(.033*d+uFase.y)-sin(uFase.y)-.033*d*cos(uFase.y);
  float c=sin(.027*d+uFase.z)-sin(uFase.z)-.027*d*cos(uFase.z);
  return vec2(a*9.+b*3., c*6.-.0011*d*d);
}
float angulo(float u){ return clamp(u*uK,-3.14159,3.14159); }
vec3 dobra(vec3 p){
  p.y-=uAlt; float a=angulo(p.x); vec2 q;
  if(abs(uK)<.0004) q=vec2(p.x,p.y);
  else q=vec2(sin(a)/uK-sin(a)*p.y,(1.-cos(a))/uK+cos(a)*p.y);
  return vec3(q+caminho(p.z),-p.z);
}
`;
export const RELEVO = /* glsl */`
uniform float uRel,uLarg;
float relevo(float u,float s){ float o=max(abs(u)-uLarg-1.5,0.); return uRel*smoothstep(0.,16.,o)*(.35+.65*(.5+.5*sin(u*.19+sin(s*.043)*2.)*cos(s*.061+u*.07)))+o*o*.002*uRel*.4; }
`;
// A troca de cenário: o lugar novo nasce de onde a pessoa bate no chão e se espalha em círculo.
// uImp: lado, distância, raio da onda, altura da onda. frente() > 0 já é o lugar novo.
export const ONDA = /* glsl */`
uniform vec4 uImp;
float longe(float u,float s){ return length(vec2(u-uImp.x,s-uImp.y)); }
float frente(float u,float s){ return uImp.z-longe(u,s); }
float ergue(float u,float s){ if(uImp.z<0.) return 0.; float r=longe(u,s),f=uImp.z-r; return uImp.w*exp(-f*f*.012)*smoothstep(5.,26.,r); }
`;
// Duas paletas: a do lugar de agora e a do próximo. pal() escolhe.
export const CEU_COR = /* glsl */`
uniform vec3 uTopo,uMeio,uHoriz,uLuz,uTopo2,uMeio2,uHoriz2,uLuz2; uniform vec2 uSol; vec3 gT,gM,gH,gL; float gS;
void pal(float m){ gT=mix(uTopo,uTopo2,m); gM=mix(uMeio,uMeio2,m); gH=mix(uHoriz,uHoriz2,m); gL=mix(uLuz,uLuz2,m); gS=mix(uSol.x,uSol.y,m); }
vec3 corCeu(float y){ return y>0. ? mix(gH,mix(gM,gT,smoothstep(.12,.75,y)),smoothstep(0.,.26,y)) : mix(gH,gM*.55,smoothstep(0.,-.5,y)); }
const vec3 SOL=vec3(.3024,.1229,-.9452);
vec3 nevoa(vec3 olhar){ float a=max(dot(olhar,SOL),0.); return gH+gL*vec3(1.,.74,.42)*(pow(a,5.)*.22+pow(a,40.)*.25)*gS; }
vec3 tom(vec3 c){ c=clamp(c,0.,1.3); vec3 q=min(c,1.); c=mix(c,q*q*(3.-2.*q),.30); float l=dot(c,vec3(.3,.59,.11)); return max(mix(vec3(l),c,1.04),0.); }
`;
