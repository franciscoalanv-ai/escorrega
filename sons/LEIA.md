# Sons gravados

`manifesto.json` lista os sons gerados no ElevenLabs (flow `cTTRKIEEzU9rx9KG0kjh`): 152 ambientes, climas e efeitos, e 22 músicas.

Já estão no jogo, em `docs/sons/` (volume igualado e laço costurado fora do jogo; `lacos.json` guarda o tamanho de cada laço). Para trocar ou somar:

1. Pedir os links novos com `creative_get_flow_run_status`, até 20 `session_id` por vez. Eles vencem em cerca de um dia.
2. Baixar cada um como `docs/sons/<chave>.mp3` e reduzir para 96 kbps (`ffmpeg -b:a 96k`), porque celular baixa pela rede.
3. `npm run build`. O build lê a pasta e só ativa o que existe. `src/gravados.js` carrega, costura o laço e iguala o volume.
4. `musica_<fase>`, `musica_menu`, `musica_voo`, `musica_vitoria` e `musica_abertura` (e `ceu`/`inferno`, que tomam a abertura conforme o lado) já estão ligadas em `src/som.js`. Com o arquivo presente, a sintetizada cala. A Banda fica com a sintetizada durante a descida, porque os obstáculos andam na batida dela.
5. Conferir: laço sem estalo, efeitos curtos sem silêncio no começo, nenhum ambiente com fala, música sem letra estranha. Depois `npm test`, commit e push.
