# Sons gravados

`manifesto.json` lista os sons gerados no ElevenLabs (flow `cTTRKIEEzU9rx9KG0kjh`): 226 ambientes, climas e efeitos, e 48 músicas.

Já estão no jogo, em `docs/sons/` (volume igualado e laço costurado fora do jogo; `lacos.json` guarda o tamanho de cada laço). Para trocar ou somar:

1. Pedir os links novos com `creative_get_flow_run_status`, até 20 `session_id` por vez. Eles vencem em cerca de um dia.
2. Baixar cada um como `docs/sons/<chave>.mp3` e reduzir para 96 kbps (`ffmpeg -b:a 96k`), porque celular baixa pela rede.
3. `npm run build`. O build lê a pasta e só ativa o que existe. `src/gravados.js` carrega, costura o laço e iguala o volume.
4. `musica_<fase>`, `musica_menu`, `musica_voo`, `musica_vitoria` e `musica_abertura` (e `ceu`/`inferno`, que tomam a abertura conforme o lado) já estão ligadas em `src/som.js`. Com o arquivo presente, a sintetizada cala. A Banda fica com a sintetizada durante a descida, porque os obstáculos andam na batida dela.
5. Conferir: laço sem estalo, efeitos curtos sem silêncio no começo, nenhum ambiente com fala, música sem letra estranha. Depois `npm test`, commit e push.

## Trilha por lugar (26/12/2026)

Cada lugar tem a sua música, `musica_<nome>`. Dois lugares seguidos nunca repetem, nem na virada de fase, e uma música não aparece em duas fases (fora `fim`, `avesso` e as que eles emprestam). A exceção é a Banda, que tem uma música só e continua com a sintetizada, porque os obstáculos andam na batida dela.

- Novas: caverna, neve, deserto, estrada, noite, shopping, abismo, tumba, deuses, cometa, forja, cripta, estrela, batalha, formiga, circo, barriga (corpo), carrinho (mercado).
- Trocada: `musica_universo`, agora sombria. A antiga virou `musica_breu` (quarto), sem gasto novo. A primeira `musica_mar` voltou como `musica_fundo`.
- Preparo das músicas: pontas que somem são cortadas, a subida lenta de volume é aplainada, -17 LUFS, mp3 de 112 kbps. O laço é a troca de fitas de `src/gravados.js` (2,4 s), por isso o arquivo começa e acaba com som cheio.
- Efeitos novos: vidro_quebra, vidro_quebra_grande, parede_estoura, madeira_estoura, papel_rasga, chao_racha, cambalhota, pouso_perfeito, tropeco, subida_rampa, voo_longo, telhado_corre (laço de 3,9 s, em `lacos.json`), diamante, conquista, login.
- Conferido só por medição. Falta alguém ouvir.
