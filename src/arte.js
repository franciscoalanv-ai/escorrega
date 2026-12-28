// desenhos em imagem usados nos menus: moeda, baús, poderes e modos. Ficam em docs/varal
const R = /\/previa\/$/.test(location.pathname) ? '../' : '';
export const ARTE = k => `${R}varal/${k}.webp?${VERSAO}`;
document.documentElement.style.setProperty('--moe', `url("${new URL(ARTE('m_moeda'), location.href).href}")`);
