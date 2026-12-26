export const UTIL = /* glsl */`
precision highp float;
uniform float uS, uT, uK, uTempo; uniform vec4 uFase; uniform float uCalmo;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
`;
// A mesma conta existe em JS (jogo.js), para a pessoa e a câmera.
export const DOBRA = /* glsl */`
vec2 caminho(float d){
  float a=sin(.021*d+uFase.x)-sin(uFase.x)-.021*d*cos(uFase.x);
  float b=sin(.033*d+uFase.y)-sin(uFase.y)-.033*d*cos(uFase.y);
  float c=sin(.027*d+uFase.z)-sin(uFase.z)-.027*d*cos(uFase.z);
  return vec2(a*9.+b*3., c*6.-.0011*d*d);
}
float angulo(float u){ return clamp(u*uK,-3.14159,3.14159); }
vec3 dobra(vec3 p){
  float a=angulo(p.x); vec2 q;
  if(abs(uK)<.0004) q=vec2(p.x,p.y);
  else q=vec2(sin(a)/uK-sin(a)*p.y,(1.-cos(a))/uK+cos(a)*p.y);
  return vec3(q+caminho(p.z),-p.z);
}
`;
export const RELEVO = /* glsl */`
uniform float uRel,uLarg;
float relevo(float u,float s){ float o=max(abs(u)-uLarg-1.5,0.); return uRel*smoothstep(0.,16.,o)*(.35+.65*(.5+.5*sin(u*.19+sin(s*.043)*2.)*cos(s*.061+u*.07)))+o*o*.002*uRel*.4; }
`;
export const CEU_COR = /* glsl */`
uniform vec3 uTopo,uMeio,uHoriz,uLuz;
vec3 corCeu(float y){ return y>0. ? mix(uHoriz,mix(uMeio,uTopo,smoothstep(.12,.75,y)),smoothstep(0.,.26,y)) : mix(uHoriz,uMeio*.55,smoothstep(0.,-.5,y)); }
`;
