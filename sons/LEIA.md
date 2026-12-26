# Sons gravados

`manifesto.json` lista os sons gerados no ElevenLabs (flow `cTTRKIEEzU9rx9KG0kjh`): 146 ambientes, climas e efeitos, e 2 músicas de prova.

Para colocar no jogo:

1. Pedir os links novos com `creative_get_flow_run_status`, até 20 `session_id` por vez. Eles vencem em cerca de um dia.
2. Baixar cada um como `docs/sons/<chave>.mp3` e reduzir para 96 kbps (`ffmpeg -b:a 96k`), porque celular baixa pela rede.
3. `npm run build`. O build lê a pasta e só ativa o que existe. `src/gravados.js` carrega, costura o laço e iguala o volume.
4. `musica_<fase>` ainda não está ligado em `src/som.js`: com o arquivo presente, ele deve substituir a música sintetizada da fase.
5. Conferir: laço sem estalo, efeitos curtos sem silêncio no começo, nenhum ambiente com fala. Depois `npm test`, commit e push.
