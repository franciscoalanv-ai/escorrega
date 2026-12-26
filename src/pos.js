// Acabamento: a cena é desenhada num quadro à parte (com suavização), ganha brilho nas luzes e vai para a tela na resolução cheia.
import * as THREE from 'three';
export function criarAcabamento(R, aa = 4) {
  const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cena = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; cena.add(q);
  const alvo = (s = 0) => { const t = new THREE.WebGLRenderTarget(4, 4, { samples: s, depthBuffer: true, stencilBuffer: false, colorSpace: THREE.SRGBColorSpace }); t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.generateMipmaps = false; return t; };
  const A = alvo(aa), B = alvo(), C = alvo(), mat = (u, f) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: vs, fragmentShader: 'precision highp float; varying vec2 v; ' + f });
  const luz = mat({ t: { value: A.texture }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 p; vec3 k(vec2 o){ vec3 c=texture2D(t,v+o*p).rgb; float m=max(c.r,max(c.g,c.b)); return c*smoothstep(.80,1.,m)*.85; } void main(){ gl_FragColor=vec4((k(vec2(-1.,-1.))+k(vec2(1.,-1.))+k(vec2(-1.,1.))+k(vec2(1.,1.)))*.25,1.); }');
  const borra = mat({ t: { value: null }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture2D(t,v).rgb*.2; c+=(texture2D(t,v+p*1.4).rgb+texture2D(t,v-p*1.4).rgb)*.18; c+=(texture2D(t,v+p*3.3).rgb+texture2D(t,v-p*3.3).rgb)*.13; c+=(texture2D(t,v+p*5.3).rgb+texture2D(t,v-p*5.3).rgb)*.09; gl_FragColor=vec4(c,1.); }');
  const fim = mat({ t: { value: A.texture }, b: { value: B.texture }, p: { value: new THREE.Vector2() }, n: { value: .3 }, g: { value: .42 }, vel: { value: 0 } }, `uniform sampler2D t,b; uniform vec2 p; uniform float n,g,vel;
    void main(){ vec3 c=texture2D(t,v).rgb; vec3 m=(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb)*.25; c=max(c+clamp((c-m)*n,-.10,.10),0.);
      vec3 l=texture2D(b,v).rgb; c=1.-(1.-min(c,1.))*(1.-min(l*g,1.)); float y=dot(c,vec3(.3,.59,.11)); c=mix(vec3(y),c,1.12); c*=mix(vec3(.84,.95,1.12),vec3(1.05,1.,.94),smoothstep(.0,.55,y)); c*=1.-.08*smoothstep(.55,1.,y); c=mix(c,c*c*(3.-2.*min(c,1.)),.38);
      vec2 q=v-.5; c*=1.-dot(q,q)*.60; gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`);
  const passa = (m, a) => { q.material = m; R.setRenderTarget(a); R.render(cena, cam); };
  return { brilho: 1, tamanho(w, h, e) { const W = Math.max(4, Math.round(w * e)), H = Math.max(4, Math.round(h * e)); A.setSize(W, H); B.setSize(Math.max(2, W >> 2), Math.max(2, H >> 2)); C.setSize(Math.max(2, W >> 2), Math.max(2, H >> 2)); luz.uniforms.p.value.set(1 / W, 1 / H); fim.uniforms.p.value.set(1 / W, 1 / H); fim.uniforms.n.value = e < 1 ? .34 : .14; },
    desenha(c, k) { const l = R.info.autoReset; R.info.autoReset = false; R.info.reset(); R.setRenderTarget(A); R.render(c, k); passa(luz, B); borra.uniforms.t.value = B.texture; borra.uniforms.p.value.set(1 / B.width, 0); passa(borra, C); borra.uniforms.t.value = C.texture; borra.uniforms.p.value.set(0, 1 / B.height); passa(borra, B); passa(fim, null); R.info.autoReset = l; } };
}
