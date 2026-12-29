# Fase 12 — Prima Ora: os 100 primeiros

"Della prima ora", em italiano, é quem está junto desde a primeira hora. Os 100 primeiros
torcedores ganham um número, um selo e um capacete só deles. É grátis e não se compra.

| Arquivo | Papel |
| --- | --- |
| `src/lib/prima-ora.ts` | Limite, texto do selo e quem pode usar o capacete Oro (testes em `prima-ora.test.ts`) |
| `src/lib/prima-ora-db.ts` | Dá o próximo número e lista quem aparece na home |
| `src/components/PrimaOraBadge.tsx` | O selo |
| `src/components/home/PrimaOraSection.tsx` | A seção na página inicial |
| `src/app/api/prima-ora/route.ts` | Entrega a lista ao navegador, com 1 minuto de cache |
| `src/app/(site)/conta/PrimaOra.tsx` | Onde o torcedor liga ou desliga a presença na seção |

## Regras

- Número pela ordem de criação da conta. Quem já tinha conta recebeu o seu na migração `prima_ora`.
- O selo aparece ao lado do nickname onde a pessoa **já** aparece: bolão, comentários e perfil público.
- Na seção da home só entra quem ativar em Minha conta. Precisa de nickname.
- Torcedor bloqueado não ganha número e some da seção.
- Conta apagada deixa o número vago, sem repassar. A exceção é o último número dado: ele volta para a fila.

## Decisões

- **O servidor confere o capacete Oro.** Esconder a opção na tela não basta: dá para enviar o
  formulário à mão. Quem não tem número e tenta fica com o capacete padrão.
- **Falhou ao dar o número? A conta é criada mesmo assim**, e o site tenta de novo na próxima visita.
- **Os nicknames não vão para o Google.** A home é estática e indexada, então a lista fica fora do
  HTML: o navegador pede depois, em `/api/prima-ora`. O cache de 1 minuto poupa o banco.

## Conceitos para estudar

- **Condição de corrida**: duas contas criadas no mesmo instante leem "o último é 99" e as duas
  querem o 100. O `pg_advisory_xact_lock` faz uma fila, e o índice único é a segunda proteção.
- **Função de janela**: `row_number() over (order by created_at)` numera as linhas pela ordem.
- **Autorização no servidor** e consentimento com data (LGPD).

## Grupo do WhatsApp só para quem tem conta

- O convite saiu do código e foi para a variável `WHATSAPP_GROUP_URL` (`.env` e Vercel).
- `conta/GroupAccess.tsx` roda **no servidor** e lê a variável; `JoinGroup.tsx` roda no navegador e
  recebe o link pronto. Se o link estivesse escrito no `JoinGroup`, qualquer visitante o acharia no
  JavaScript do site, mesmo sem ver o botão.
- `GroupLink.tsx` é só um atalho: manda para `/conta#grupo` ou para a criação de conta.
- Conta bloqueada não vê o convite.

## Coleção de capacetes (edições especiais)

- `avatars.ts`: cada edição tem `edition`. Com `race`, ganha quem palpitar no bolão daquele GP.
  Sem `race` (Monaco Rosa, Fiorano), só a equipe libera, no painel: Torcedores → Capacetes liberados.
  Tirou a liberação? O hook `beforeChange` de `Fans.ts` tira o capacete de quem estava usando.
- `collection.ts`: as regras, em funções puras com testes. `collection-db.ts`: busca no banco.
- `helmet-art.ts`: a pintura de cada edição, em camadas de SVG.
- **Dado derivado**: quem ganhou pelo bolão não é gravado em lugar nenhum. O site olha o palpite e o
  prazo e conclui. Não precisa de robô, e não há duas informações que possam discordar.
- **Autorização no servidor**: o capacete bloqueado fica desativado na tela, mas quem recusa de
  verdade é o `updateProfile`, porque um formulário pode ser forjado.
- Para criar a edição de outro GP: uma linha em `avatars.ts`, a pintura em `helmet-art.ts` e uma
  migração (a lista de capacetes é um tipo do Postgres).

## Capacete do piloto e a troca por temporada

- `avatars.ts`: cada capacete de piloto tem `driver` (o slug dele no site). Só veste quem o tem como
  piloto principal. A lista é também a do grid: quem não tem capacete não pode ser escolhido como principal.
- `helmet-art-drivers.ts`: as pinturas. São nossas, sem logos nem patrocinadores.
- `driver-lock.ts`: a regra da troca, em funções puras com testes. Livre até fecharem os palpites do
  1º GP do ano; depois, uma troca até 31 de dezembro. A primeira escolha e a saída de um piloto que
  deixou o grid não gastam a troca.
- `driverChangedAt` (em Torcedores): a data da troca usada. Para devolver a troca, apague a data no painel.
- O formulário envia `piloto`, e não o nome do capacete. O **servidor** descobre qual é pelo piloto
  principal, então capacete e piloto não têm como discordar.
- **Confirmação em duas etapas**: o servidor responde "tem certeza?" e só grava se o pedido voltar com
  `confirmDriver` do mesmo piloto. Mudar a escolha no meio do caminho pede confirmação de novo.
- **Quando o grid mudar**: piloto novo = uma linha em `avatars.ts`, a pintura e uma migração. Piloto que
  saiu = apague a linha dele e a pintura: quem o seguia troca sem gastar, e o avatar volta ao padrão.

## Minha conta no desktop

- A partir de 1024 px (`lg:`), a página tem duas colunas: menu lateral (`SectionNav`) e os blocos (`Card`).
  No celular e no iPad em pé, uma coluna só, e o mesmo menu vira uma faixa de atalhos presa no topo.
- **`position: sticky`**: o menu, a prévia do capacete e a barra de salvar grudam na tela sem JavaScript.
  O elemento só gruda enquanto o pai dele estiver à vista, por isso a barra some depois do formulário.
- **Estado "sujo" (`dirty`)**: o `onChange` do `<form>` recebe a mudança de qualquer campo (o evento
  sobe até ele). É ele que liga o aviso "Alterações não salvas" e faz a barra grudar.

## Guia de navegação na home

- `SectionNav` serve à home e a Minha conta. Na home é a faixa (`variant="page"`) em todas as telas: os blocos
  de lá usam a largura toda, e um menu lateral os espremeria.
- Bloco novo na home: envolva em `<Block id="...">` em `page.tsx` e some uma linha em `SECTIONS`.
- **Bloco que pode não existir** (sem posts, sem corrida): o componente mede a altura no navegador e tira o
  atalho de quem está vazio. O `ResizeObserver` refaz a conta quando a página muda de tamanho.

## Parceiros (capacete por link)

- Painel → **Parceiros**: nome, capacete, prazo e "No ar". O link é `/parceiro/<endereço>`. Desmarcado, dá 404.
- `state.ts`: as regras (no ar, prazo, conta nova), em funções puras com testes. `claim.ts`: entrega e registro.
- **Voltar depois do login**: o botão leva a `/entrar?next=/parceiro/...`. O `next` atravessa o Google e o e-mail
  de confirmação, e `safeNext` só aceita caminhos deste site.
- **GET não muda nada**: abrir o link não entrega o capacete. Quem entrega é o botão (POST), para robôs de
  prévia e abas abertas sem querer não gerarem resgates.
- **Índice único composto** (`partner` + `fan`): dois cliques ao mesmo tempo não contam duas vezes.
- **Campo virtual** (`virtual: true`): "Contas novas" e "Já tinham conta" são contados ao abrir o painel.
- Parceiro novo = uma linha em `avatars.ts` com `edition: { partner: true }`, a pintura e uma migração.

## Perfis parceiros no X (home e Minha conta)

- Cadastro no painel: em **Pilotos** (perfil de um piloto) ou em **Equipes** (perfil da equipe inteira).
- `src/lib/x-partners.ts` decide a ordem: piloto principal, equipe dele, outros pilotos. É uma função pura, usada
  no servidor (home pessoal, página do piloto) e no navegador (Minha conta, onde a lista muda ao trocar o piloto).
- Aparecem os perfis de todos os pilotos escolhidos, em cartões de uma linha com a borda na cor da equipe.
- Na home, a seção só existe na versão de quem está logado (`inicio/page.tsx`).
- **Um campo, duas coleções**: `xPagesField` (`src/collections/f1/x-pages.ts`) evita repetir a configuração.

## Duelo de torcidas (bolão)

- A torcida é a equipe principal, escolhida em Minha conta (`favoriteTeam`). Vazio = a do piloto principal (`coalesce` no SQL).
  Trava no 1º GP do ano para quem já escolheu (`teamLocked`): ninguém pula para a torcida que está ganhando.
- `src/lib/pool/duel.ts` tem as contas, em função pura com testes.
- O gráfico "A torcida por equipe" (home e painel) usa a mesma regra: `getTeamFans`, em `src/lib/f1/followers.ts`.
- **Média, não soma**: compara torcidas de tamanhos diferentes. O mínimo de 3 pessoas evita que um palpite de sorte lidere.
- Antes do primeiro resultado, mostra só quantas pessoas palpitaram, nunca o que palpitaram.
- Nada fica gravado: como no ranking, os pontos são refeitos a partir dos palpites e do resultado oficial.

## Home pessoal e carregamento

- "/" tem duas páginas: a do visitante (`page.tsx`, estática) e a de quem está logado (`inicio/page.tsx`, dinâmica).
- **Rewrite** (`src/proxy.ts`): o servidor confere a sessão e entrega a outra página sem mudar o endereço. Como a
  escolha vem antes do HTML, ninguém vê uma versão piscar antes da outra. Um *redirect* mudaria o endereço.
- **Streaming com `<Suspense>`**: o alto da página chega primeiro; cada bloco chega quando a busca dele termina.
  Enquanto isso aparece o molde (*skeleton*), de `src/components/home/mine/Skeletons.tsx`.
- **O molde tem as medidas do cartão de verdade**, para a página não pular na troca (o Google mede isso: *CLS*).
  Mudou um cartão? Mude o molde junto.
- `loading.tsx` é o molde da página inteira, para quem chega clicando num link do site.
- **Erro por bloco** (`SectionError`, com `catchError` do Next): se uma busca falha, só aquele bloco mostra
  "Tentar de novo". `error.tsx` cobre o caso raro de nem o perfil carregar.
- **Um aviso só** (`src/lib/home-notice.ts`, com testes): piloto, palpite, capacete novo, equipe, nesta ordem.
- **`cache()` do React**: o aviso e o cartão do bolão pedem os mesmos dados, e a busca acontece uma vez por visita.
- Bloco novo: envolva em `<Block id what skeleton>` em `inicio/page.tsx` e some uma linha em `SECTIONS`.

## Primeiro acesso guiado

Conta nova cai em `/boas-vindas`: piloto, nickname e palpite, um passo por vez, e termina na home já preenchida.

| Arquivo | Papel |
| --- | --- |
| `src/lib/welcome.ts` | Qual é o próximo passo (testes em `welcome.test.ts`) |
| `src/lib/welcome-db.ts` | O que a conta já fez e se há GP com palpites abertos |
| `src/app/(site)/boas-vindas/` | A página, os formulários de cada passo e as Server Actions |
| `src/app/auth/callback/route.ts` | Manda para lá quem entra sem piloto escolhido |

- **Nada guarda o progresso**: o passo sai dos próprios dados (tem piloto? tem nickname? já palpitou?). Saiu sem
  escolher o piloto? O próximo login volta para cá. Já tinha piloto? Vai para a home, e o aviso do alto lembra o resto.
- Quem entrou por um link que pede uma página (`?next=/bolao`) vai para ela, não para o primeiro acesso.
- **O passo fica no endereço** (`?passo=2`), então o botão Voltar do navegador funciona.
- **Cada passo grava só o seu campo.** O formulário de Minha conta grava tudo de uma vez; aqui isso apagaria o resto.
- Pular é permitido. Sem nickname não há palpite, então quem pula o passo 2 vai direto para a home.
- Sem GP aberto, são só dois passos.
- **Mesmo formulário, outra ação**: `PickForm` recebe `submit`. No bolão ele salva e fica; aqui, salva e vai para a home.
- `redirect()` funciona lançando um erro: dentro de um `try`, o `catch` o engoliria.

## Carregamento do Bolão e de Minha conta

| Arquivo | Papel |
| --- | --- |
| `src/app/(site)/bolao/loading.tsx` | Molde do bolão |
| `src/app/(site)/conta/(perfil)/loading.tsx` | Molde de Minha conta |
| `src/components/HashScroll.tsx` | Leva até o bloco do link (`/conta#capacete`) quando o conteúdo chega |

- **Grupo de rotas**: a pasta `(perfil)`, entre parênteses, não aparece no endereço. O `loading.tsx` vale para a pasta
  dele e para as de dentro; sem o grupo, o molde de Minha conta apareceria também em `/conta/senha`.
- **`still`** (em `Header` e `PageIntro`): desliga a entrada suave. O molde já fez a animação, e repeti-la faria o alto
  da página piscar. Página com `loading.tsx` usa `still`; o molde não usa.
- **Link com `#`**: o navegador procura o bloco enquanto só existe o molde, não acha e desiste. Daí o `HashScroll`.
- **Redirecionar antes do molde**: quando o molde sai, a resposta já começou como 200, e um `redirect()` da página
  chega tarde. Por isso o proxy manda quem não tem cookie de login para `/entrar`. A página confere a sessão de novo.
- **`Promise.all`** em Minha conta: buscas independentes saem juntas, e a espera é a da mais lenta.
- Salvar o perfil ou o palpite não traz o molde de volta: `refresh()` troca os dados mantendo a página na tela.

## Home de fim de semana de corrida

De quinta até a quarta seguinte, o alto da home pessoal muda. Só vale para a F1.

| Quando | O que aparece |
| --- | --- |
| Quinta até 3 h depois da largada | Programação, contagem para a próxima sessão e a situação do palpite |
| Depois disso, até quarta | Os pontos no GP, com o palpite ao lado do resultado |
| Fora desses dias | O cartão "Próxima corrida", como antes |

| Arquivo | Papel |
| --- | --- |
| `src/lib/f1/weekend.ts` | A regra: que GP é, em que fase está e o que vem agora (testes em `weekend.test.ts`) |
| `src/components/home/mine/RaceWeekend.tsx` | Os dois cartões |
| `src/components/RefreshIn.tsx` | Busca a página de novo quando uma sessão começa ou termina |

- **O relógio entra como parâmetro**: `weekendOf(races, now)` não pergunta a hora, recebe. Por isso dá para testar
  "domingo, durante a corrida" em qualquer dia do ano.
- **Fuso**: o servidor da Vercel vive em UTC. A quinta que vale é a de Brasília, então a conta desconta 3 horas antes
  de separar os dias. O treino de sexta na Austrália acontece na noite de quinta aqui, e entra certo.
- **`router.refresh()`** pede a página de novo ao servidor e troca só o que mudou: nada de tela branca nem de molde.
  O servidor manda *quanto falta*, não a hora, porque o relógio do celular pode estar errado.
- **Um pedido só**: até a corrida, o aviso do alto não cobra o palpite, porque o cartão do fim de semana já cobra.
- **Os pontos chegam na manhã seguinte**, quando o robô baixa o resultado oficial. Até lá, o cartão avisa.
- Conta bloqueada vê a programação e o resultado, sem a parte do bolão.

## Página do post: leitura e compartilhar

| Arquivo | Papel |
| --- | --- |
| `src/lib/post-outline.ts` | Lê o texto do post: índice, tempo de leitura e fontes (testes em `post-outline.test.ts`) |
| `src/app/(site)/blog/[slug]/page.tsx` | A página |
| `src/app/(site)/blog/[slug]/ReadingBar.tsx` | A faixa vermelha de progresso |
| `src/app/(site)/blog/[slug]/Share.tsx` | WhatsApp, X e copiar link |

Para quem escreve no painel:

- **Em resumo** (opcional): até 4 frases, uma por linha. Vazio, o quadro não aparece.
- **Índice**: sai dos subtítulos "Título 2" (h2). Aparece a partir de 3.
  No computador é um menu lateral; no celular e no tablet, a mesma faixa da home, presa no topo (`SectionNav`).
- **Fontes**: escreva um subtítulo "Fontes" como último capítulo, e ele vira o bloco recolhido no fim.
- **Tempo de leitura**: 200 palavras por minuto, sem contar as fontes.

Conceitos:

- **O conteúdo é uma árvore**: o editor (Lexical) guarda o texto como JSON (título, parágrafo, lista), não como HTML.
  Por isso dá para achar os subtítulos e separar as fontes sem mexer no que foi escrito.
- **Converter**: função que diz como cada tipo de nó vira HTML. O nosso só troca o do título, para ele ganhar um `id`.
- **`<details>`** (usado nas fontes): abre e fecha sozinho, sem JavaScript, e já funciona com teclado e leitor de tela.
- **Dados estruturados (JSON-LD)**: um bloco invisível que diz ao Google que a página é um artigo, de quem e de quando.
- **`ref` em vez de estado**: a rolagem dispara dezenas de vezes por segundo. A faixa escreve direto no estilo, e o
  React não redesenha a página a cada passo.
- **Compartilhar sem rastreador**: os botões são links comuns. Os oficiais das redes carregariam código delas no site.

## Reações nos posts

Forza, Crise ou Burrada, no fim do texto. Todo mundo vê os totais; reagir é para quem tem conta.

| Arquivo | Papel |
| --- | --- |
| `src/lib/reactions/kinds.ts` | A lista das reações, usada pela tela, pelo servidor e pelo banco (testes em `kinds.test.ts`) |
| `src/lib/reactions/db.ts` | Soma os totais e grava, troca ou tira a reação |
| `src/collections/Reactions.ts` | A tabela, fora do menu do painel |
| `src/app/api/reacoes/route.ts` | Entrega os totais e a sua reação ao navegador |
| `src/app/(site)/blog/[slug]/Reactions.tsx` | Os três botões |

- **Atualização otimista**: o número muda no toque, antes de o servidor responder. Se der errado, volta ao que era.
- **Pedido idempotente**: o navegador manda como a reação deve *ficar* ("crise" ou nenhuma), e não "inverta". Repetir o
  mesmo pedido dá o mesmo resultado.
- **Índice único** (post + torcedor): quem garante um voto por pessoa é o banco, mesmo com dois aparelhos ao mesmo tempo.
- **A página continua estática**: os totais chegam depois, por `/api/reacoes`, como já acontece com os comentários.
- **Privacidade**: só os totais saem do servidor. Conta bloqueada não conta; conta ou post apagado leva as reações junto.
- **`aria-pressed`** diz ao leitor de tela qual botão está ligado.

## Enquete no post

No painel, em cada post: **Enquete**, com uma pergunta e de 2 a 4 respostas. Vazia, não aparece nada. No site ela fica
no fim do texto, antes das reações. O resultado aparece depois do voto, no total e por torcida.

| Arquivo | Papel |
| --- | --- |
| `src/lib/poll/rules.ts` | As regras: o que o painel aceita e como os votos viram resultado (testes em `rules.test.ts`) |
| `src/lib/poll/db.ts` | Soma os votos no banco e grava ou troca o voto |
| `src/collections/PollVotes.ts` | A tabela de votos, que ninguém lê pelo painel |
| `src/app/api/enquete/route.ts` | Entrega os votos ao navegador |
| `src/app/(site)/blog/[slug]/Poll.tsx` | A enquete no post |

- **O voto guarda o `id` da resposta**, não o texto. Corrigir um erro de digitação não perde nenhum voto.
- **Torcida**: a equipe principal da pessoa ou, sem escolha, a do piloto principal. É a regra do duelo de torcidas.
- **Voto secreto**: uma torcida só aparece com 5 votos ou mais. E se os votos fora da lista forem menos de 5, a menor
  torcida mostrada também sai: senão, bastaria subtrair do total para descobrir como eles votaram.
- **Resultado só depois do voto**: o servidor nem manda os números antes. Esconder só na tela não esconderia de verdade.
- **Validação num lugar só**: `pollProblem` confere a enquete inteira ao publicar. Um rascunho pode ficar pela metade.

## Convites que não perdem ninguém no caminho

- **Conta criada por um post ou pelo bolão** passa antes pela escolha do piloto, só esse passo, e volta para onde
  estava. Sem piloto, o voto e o palpite não entram em nenhuma torcida. `returnTo` (`src/lib/welcome.ts`) diz quais
  endereços valem; `src/app/auth/callback/route.ts` decide o destino.
- **Link direto para a enquete**: o endereço do post com `#enquete` no fim.
- **Convite do bolão**: `POOL_HOOK` e `POOL_INVITE` (`src/lib/pool/score.ts`), usados na página, na home e na prévia.
- **Prévia do link do bolão**: `src/app/(site)/bolao/opengraph-image.tsx` mostra o GP aberto e o capacete dele.

## Compartilhar o palpite

Quem já palpitou vê "Desafie a sua torcida" na página do bolão: WhatsApp, X, copiar o link ou baixar a imagem.

| Arquivo | Papel |
| --- | --- |
| `src/lib/pool/share.ts` | Monta e confere o link secreto (testes em `share.test.ts`) |
| `src/lib/pool/shared-pick.ts` | Busca o palpite do link, só com o que pode ser público |
| `src/app/(site)/palpite/[token]/page.tsx` | A página que o link abre, com o convite |
| `src/app/(site)/palpite/[token]/imagem/route.tsx` | O cartão em PNG |

- **Palpite aberto é segredo**, menos para quem recebe o link. O endereço leva uma assinatura (HMAC) feita com o
  `PAYLOAD_SECRET`: trocar o número não abre o palpite de outra pessoa. É a mesma ideia do descadastro da newsletter.
- **Nada novo no banco**: a assinatura é calculada na hora. Se o `PAYLOAD_SECRET` mudar, os links antigos param.
- **`?v=` no fim do link**: o X e o WhatsApp guardam a prévia de cada endereço. Trocou o palpite, muda o endereço, e a
  prévia sai nova. Um link antigo também mostra o palpite atual.
- **`ScrollToHash`**: numa página com `loading.tsx`, o navegador procura o `#trecho` antes de ele existir.

## Ligas do bolão

Um grupo de amigos com a própria classificação. A liga não muda o jogo: usa os mesmos palpites e pontos do ranking geral.

| Arquivo | Papel |
| --- | --- |
| `src/lib/leagues/rules.ts` | Nome, código do convite e classificação (testes em `rules.test.ts`) |
| `src/lib/leagues/db.ts` | Criar, entrar, sair e cuidar da liga, com a conferência de quem pode o quê |
| `src/collections/Leagues.ts` | As duas tabelas: `leagues` e `league_members` |
| `src/app/(site)/liga/[code]/page.tsx` | O convite (de fora) e a classificação (de dentro) |
| `src/app/(site)/bolao/Leagues.tsx` | "Suas ligas", na página do bolão |

- **Relação de muitos para muitos**: uma pessoa está em várias ligas, e uma liga tem várias pessoas. Por isso existe a tabela
  do meio, `league_members`, com uma linha por par. O índice único (liga + torcedor) impede entrar duas vezes, mesmo com
  dois toques no botão.
- **O link é a chave**: o código tem 10 letras sorteadas com `crypto.randomInt`, e não `Math.random`, que dá para prever.
  Vazou? Quem cuida da liga troca o link, e o antigo para na hora.
- **Autenticação não é autorização**: a ação confere quem é a pessoa (sessão) e depois se ela cuida daquela liga (`owned`).
  Esconder o botão na tela não protege nada.
- **Pontos não ficam na liga**: `standings` filtra o ranking geral e refaz as posições. Se a FIA mudar o resultado, tudo se ajusta.
- **Ninguém fica preso**: quem cuida sai ou apaga a conta, e a liga passa para o membro mais antigo. Sem membros, ela acaba.
- **Privacidade**: de fora, só o nome da liga, o total de pessoas e quem convidou. De dentro, aparece quem já palpitou,
  mas o palpite só depois do prazo.
- **Só assinante cria** (`src/lib/subscriber.ts`); entrar por convite é de todos. A assinatura é uma data na ficha do torcedor
  ("Assinante até"), que um ADM marca no painel. Uma data, e não um sim/não, vence sozinha. Quando houver pagamento, ele grava
  esse mesmo campo, e o resto do site não muda.
- **Limites**: 10 ligas por pessoa e 100 pessoas por liga.
