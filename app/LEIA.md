# Do jogo para as lojas

O aplicativo é o mesmo jogo dentro de uma casca (Capacitor). Quem monta é o GitHub, na nuvem.

## Gerar os arquivos
1. No GitHub, aba **Actions**, **Aplicativo**, **Run workflow**.
2. Em uns 15 minutos aparecem dois arquivos em Artifacts:
   - `escorrega-android`: o `.apk` instala direto num celular Android para testar; o `.aab` é o que vai para a Play Store.
   - `escorrega-xcode`: o projeto do iPhone, já compilado uma vez para provar que funciona.

## Play Store
1. Criar a conta em play.google.com/console (25 dólares, uma vez) e confirmar a identidade.
2. Criar a chave de assinatura uma única vez e guardar bem: `keytool -genkeypair -v -keystore escorrega.jks -alias escorrega -keyalg RSA -keysize 2048 -validity 10000`. Sem ela não dá para atualizar o app pela mesma chave.
3. No GitHub, Settings, Secrets and variables, Actions: `ANDROID_CHAVE_BASE64` (o arquivo em base64) e `ANDROID_SENHA`. O próximo `.aab` já sai assinado.
4. Conta pessoal nova: teste fechado com 12 pessoas inscritas por 14 dias seguidos antes de pedir a publicação.

## Ordem para lançar na Play Store
1. Testar o `.apk` em dois ou três Androids diferentes.
2. Conta no Play Console, identidade e aparelho confirmados.
3. Criar o app com o identificador `app.escorrega` (não muda nunca mais) e subir o primeiro `.aab` no teste interno.
4. Teste fechado: 12 pessoas inscritas, 14 dias seguidos. Pedir acesso à produção contando o que mudou com o teste.
5. Produtos da loja cadastrados no Console, cobrança da Google ligada no jogo, compra de teste.
6. Anúncio com prêmio (triplicar conchas no cartão do voo): AdMob, `app-ads.txt` em escorrega.app, aviso de privacidade atualizado. O botão já existe no Varal e só aparece quando `x.anuncio` existir.

## App Store
1. Conta no Apple Developer Program (99 dólares por ano).
2. Sem Mac, a assinatura e o envio podem ser feitos na nuvem (Xcode Cloud, incluído na conta, ou um serviço como Codemagic).
3. A revisão da Apple costuma recusar app que é só um site embrulhado. O jogo roda inteiro sem internet e vibra, o que ajuda. Placar do Game Center e compra pela Apple fortalecem.

## Compras dentro do app
No aplicativo a loja de dinheiro fica desligada de propósito (`src/ranking.js`): item digital vendido dentro de app passa pelo pagamento da loja, ou por programas próprios dela para pagamento externo. O próximo passo é ligar a cobrança da Google e da Apple com os mesmos nove itens.

## Ficha da loja
- **Nome:** Escorrega
- **Frase curta:** Desça de bacia. A cada pulo, o mundo vira outro.
- **Descrição:** A bacia da vó escapou no calçadão, e cada vez que ela bate no chão, o chão vira outro lugar. São 111 lugares em 25 fases: a Beira-Mar de Fortaleza, o fundo do mar, o corpo humano, o Olimpo, o Egito, o fim do mundo. A velocidade só aumenta. Junte moedas, 30 personagens, 33 bacias e as cartas que a vó escondeu em cada fase. Tem também o Varal da Vó: lance a bacia no mar, chame os vizinhos e traga as roupas que o vento levou. Dá para jogar tudo sem cadastro.
- **Categoria:** Jogos, Arcade. **Palavras:** escorregar, corrida, bacia, fortaleza, casual
- **Privacidade:** https://escorrega.app/privacidade.html
- **Segurança dos dados:** apelido, código do aparelho e pontuação vão para o servidor quando a pessoa usa ranking, amigos ou multiplayer. Nada é vendido. Marcar "coleta" para esses três, com criptografia no envio e pedido de exclusão pelo contato.
- **Público:** 13 anos ou mais (abaixo disso entram as regras de Família, com limites para anúncio).
- **Classificação:** fantasia leve, sem violência, sem aposta. Tem compras dentro do app quando a cobrança da Google for ligada. No Varal, um voo rende a roupa da vó: humor leve, sem violência.
