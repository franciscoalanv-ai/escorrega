# Ligar o login com o Google

O jogo já está pronto. Falta ligar o servidor. Leva uns 20 minutos e é uma vez só. Enquanto o último passo não for feito, o botão do Google não aparece para ninguém, então dá para ir com calma.

O projeto é `zwcxrxvnwmzvcxmjuznk`. O endereço e a chave pública já estão em `src/ranking.js`. Essa chave pode ficar no código. As outras, `secret` e `service_role`, nunca: elas abrem tudo.

## 1. Criar as tabelas
No [Supabase](https://supabase.com/dashboard), abra o projeto e vá em **SQL Editor**. Cole e rode, um de cada vez:
1. `servidor/ranking.sql`, o ranking mundial
2. `servidor/conta.sql`, o progresso de cada pessoa
3. `servidor/apelidos.sql`, um dono para cada apelido (depois dos dois de cima)

O endereço preenchido em `src/ranking.js` também liga o ranking. Rode os dois antes de publicar, senão o ranking aparece e dá erro.

## 2. Dizer para onde voltar depois do login
Em **Authentication**, **URL Configuration**:
- **Site URL:** `https://escorrega.app/`
- **Redirect URLs**, adicionar os dois:
  - `https://escorrega.app/`
  - `https://escorrega.app/previa/`

A barra no final conta.

## 3. Pedir a chave ao Google
No [Google Cloud](https://console.cloud.google.com), com a sua conta:
1. Crie um projeto chamado Escorrega.
2. Procure **Google Auth Platform** (ou "Tela de consentimento OAuth"). Preencha nome do jogo, seu e-mail e público **Externo**. Em página inicial ponha o endereço do jogo, e em política de privacidade o mesmo endereço com `privacidade.html` no fim.
3. Em **Clientes**, crie um **ID do cliente OAuth** do tipo **Aplicativo da Web**.
4. Em **URIs de redirecionamento autorizados**, cole exatamente: `https://zwcxrxvnwmzvcxmjuznk.supabase.co/auth/v1/callback`
5. Guarde o **ID do cliente** e a **chave secreta**.
6. Em **Público-alvo**, toque em **Publicar aplicativo**. Sem isso só entram as pessoas que você puser na lista de teste.

O jogo só pede nome, e-mail e foto. Na tela do Google aparece o endereço do Supabase, e não o nome do jogo, a menos que você contrate um domínio próprio para o login.

## 4. Ligar
No Supabase, **Authentication**, **Sign In / Providers**, **Google**: ligue, cole o ID e a chave secreta e salve. O botão passa a aparecer no Perfil sem publicar o jogo de novo.

## 5. Conferir
1. Abra o jogo no celular, toque na sua foto no alto e entre com o Google.
2. Tem que aparecer "Tudo guardado na sua conta".
3. Entre com a mesma conta em outro aparelho. As moedas e as fases têm que se juntar.
4. Teste também **Apagar minha conta**, com uma conta que não seja a sua principal.

## Se der errado
- **"redirect_uri_mismatch" na tela do Google:** o endereço do passo 3.4 está diferente.
- **Volta para o jogo e diz que não deu para entrar:** confira o passo 2 e se começou e terminou no mesmo navegador. O navegador de dentro do Instagram costuma ser recusado pelo Google: abra no Chrome ou no Safari.
- **"A conta não respondeu direito":** o `conta.sql` não foi rodado.
- **Tudo parou depois de um tempo sem ninguém jogar:** projeto grátis do Supabase pausa quando fica sem uso. É só abrir o painel e reativar. O progresso continua nos aparelhos.

## Bom saber
- Moedas e itens são contados no aparelho. Quem entende de código consegue mudar os próprios. Isso não afeta a conta dos outros.
- No aplicativo das lojas o login não aparece ainda. O código do Perfil funciona lá.
- `compras.sql` e a pasta `functions` são da loja, explicada abaixo.

## Ligar a loja (um passo só)
A função `loja` e a tabela `compras` já estão no projeto. Falta a chave do Stripe, que só o dono da conta pode criar.

1. No painel do Stripe, em Desenvolvedores, Chaves de API, crie uma **chave restrita** com permissão de escrita em **Checkout Sessions** e mais nada.
2. No painel do Supabase, em Edge Functions, Secrets, crie `STRIPE_SECRET_KEY` e cole a chave.

A loja sai do "em breve" sozinha. A chave nunca vai para o código, para o GitHub nem para uma conversa. Para desligar, apague o segredo.

## Freio e vigia (`freio.sql`)
Roda por último. Limita pedidos por endereço de internet, recusa marca impossível no ranking e anota o que barrou. Para ver o diário, no SQL Editor: `select * from guarda.alertas order by id desc limit 50;`
Para desligar só o freio: `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';`
