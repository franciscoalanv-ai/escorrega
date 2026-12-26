// Os modelos e o movimento de cada acontecimento de passeio.js.
// faz(k): monta a peça uma vez, na bancada. anda(c, t, L): põe os ossos no lugar a cada quadro. L é o lado, -1 ou 1.
// Todo mundo olha para -z (para a frente da pista), com y para cima. Medidas: a pessoa tem 1,5.
import { AGUA } from './passeio_agua.js';
import { AR } from './passeio_ar.js';
import { TERRA } from './passeio_terra.js';
import { SONHO } from './passeio_sonho.js';
export const EVENTOS = { ...AGUA, ...AR, ...TERRA, ...SONHO };
