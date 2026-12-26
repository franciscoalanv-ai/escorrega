// Vidro que se vê através. Uso: const o = vidrar(lote(U, 'vidro_pista', 'vidro_pista', itens, { fixo: 1 })).
// O lote desenha tudo fechado; aqui só o material 7 (vidro) fica claro, com brilho na quina do olhar. A moldura e os riscos de luz continuam sólidos.
export function vidrar(o, claro = .42) {
  const m = o.material, troca = (a, b) => { if (!m.fragmentShader.includes(a)) console.error('vidrar: o desenho do lote mudou, falta ' + a); m.fragmentShader = m.fragmentShader.replace(a, b); };
  m.transparent = true;
  troca('gl_FragColor=vec4(tom(c),alfa);', `if(mt==7.&&vC.a<.5){ float q=pow(1.-abs(dot(N,V)),2.); c=mix(c,mix(vC.rgb,vec3(.8,1.,.98),.35)*(gL*.6+.35),.30+.5*q); alfa=clamp(${claro.toFixed(2)}+.5*q,0.,.92); } gl_FragColor=vec4(tom(c),alfa);`);
  o.renderOrder = 60; return o;
}
