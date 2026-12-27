# Fase 7: login com senha e painel com o login do site

## O problema

Até aqui, quem não usava o Google entrava pelo **link mágico**: cada login mandava um
e-mail. O e-mail sai pelo Resend, que no plano grátis tem limite por dia e por mês
(dividido com a newsletter). Com mais torcedores, isso ia exigir um plano pago.

## A solução

| Ação | Manda e-mail? |
| --- | --- |
| Entrar com Google | Não |
| Entrar com e-mail e senha | Não |
| Criar conta com e-mail e senha | 1 vez (confirmar que o e-mail é seu) |
| Esqueci a senha | Só quando a pessoa pede |

Uma vez logada, a pessoa continua logada naquele aparelho (o Supabase renova a
sessão sozinho). Quem sempre usou o link mágico não perde a conta: em **Esqueci a senha**
recebe um link, cria a senha e, dali em diante, entra sem e-mail.

E os ADMs: quem está logado no site com o mesmo e-mail de alguém da **Equipe do site**
abre o `/admin` direto, sem a senha do painel. No site aparece o atalho **Painel**
(menu e Minha conta).

## O que foi feito

| Parte | Onde |
| --- | --- |
| Tela de login: Google + "Já tenho conta / Criar conta" + "Esqueci a senha" | `src/app/(site)/entrar/LoginForm.tsx` |
| Retorno do login (também para login com senha, que não tem código) | `src/app/auth/callback/route.ts` |
| Criar ou trocar a senha | `src/app/(site)/conta/senha/` |
| Atalho "Painel" para ADMs | `src/components/SiteNav.tsx`, `src/lib/use-staff.ts`, `src/app/api/me/painel/route.ts` |
| Quem é da equipe? (e-mail igual ao de Usuários do painel) | `isStaff` em `src/lib/fans.ts` |
| Painel aceitando o login do site | `src/lib/supabase/payload-strategy.ts` + `auth.strategies` em `src/collections/Users.ts` |
| Sessão renovada também no `/admin` e na `/api` | `matcher` em `src/proxy.ts` |
| E-mail "Crie sua senha" | `docs/emails/redefinir-senha.html` |

## Configurar no Supabase (uma vez)

1. **Authentication → Sign In / Providers → Email**
   - *Enable Email provider*: ligado (já está).
   - *Confirm email*: **ligado**. Sem isso, qualquer um cria conta com o e-mail de outra
     pessoa (e o painel confiaria nesse e-mail).
   - *Minimum password length*: **8** (o site já pede 8; assim o servidor também exige).
2. **Authentication → Emails → Templates → Reset Password**
   - **Assunto**: `Crie sua senha no Crise na Ferrari`
   - **Corpo**: copie todo o conteúdo de [`docs/emails/redefinir-senha.html`](emails/redefinir-senha.html)
     e cole na aba *Source*.
   - O botão usa `type=recovery` (o de login usa `type=email`).
3. Nada muda em *URL Configuration*: o `**` no fim de `/auth/callback**` já cobre o link novo.

## Como o painel aceita o login do site

O Payload deixa cada coleção com login ter **estratégias** extras. Em cada pedido ao
painel ele tenta, em ordem: as estratégias da coleção → o login próprio dele (JWT).

A nossa estratégia (`supabaseStrategy`):

1. ignora pedidos vindos de outro site (cabeçalho `Sec-Fetch-Site: cross-site`), para
   um site malicioso não agir em nome do ADM (CSRF);
2. lê os cookies `sb-…` e confere o token com `getClaims` (assinatura verificada);
3. procura em **Usuários** alguém com o mesmo e-mail;
4. achou → o painel abre como essa pessoa, com a função dela (admin ou editor).

Ela só **lê** a sessão. Quem renova o token (e grava cookies novos) é o proxy, que
agora também roda em `/admin` e `/api`. Se a estratégia renovasse por conta própria sem
gravar o cookie, o Supabase veria o mesmo "refresh token" usado duas vezes e derrubaria
a sessão do site.

Detalhe: o botão **Sair** do painel encerra só o login próprio do Payload. Logado no
site, o painel continua aberto; para sair de tudo, use **Sair da conta** em Minha conta.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Senhas no Supabase Auth (`signUp`, `signInWithPassword`, `resetPasswordForEmail`, `updateUser`) | `LoginForm.tsx`, `PasswordForm.tsx` |
| Confirmação de e-mail e por que ela protege | seção "Configurar no Supabase" |
| Não revelar quem tem conta (mesma mensagem para e-mail inexistente e senha errada) | `errorMessage` em `LoginForm.tsx` |
| `autocomplete="new-password"` / `"current-password"` (gerenciadores de senha) | `LoginForm.tsx` |
| Login único (SSO) com estratégia de autenticação do Payload | `payload-strategy.ts` |
| CSRF e `Sec-Fetch-Site` | `payload-strategy.ts` |
| Rotação de refresh token (por que só o proxy renova) | `src/proxy.ts`, `src/lib/supabase/proxy.ts` |
| Pedir dado pessoal sem quebrar a página estática (fetch no navegador + cache na memória) | `use-staff.ts` |

## Conta mais completa

Um torcedor pediu para escolher mais de um piloto. Aproveitamos e completamos o perfil:

| O quê | Como funciona | Onde |
| --- | --- | --- |
| Até 4 pilotos | 1 principal (o card grande da home) + até 3 em "Também acompanha". Eram 3; o quarto foi pedido de torcedores, para caber a dupla favorita e os dois brasileiros | `otherDrivers` em `src/collections/Fans.ts`; o limite fica em `src/lib/fan-limits.ts` |
| Carro no WEC | #50, #51 ou #83; o card mostra o último resultado dele | `wecCar`; `summarizeWecCar` em `src/app/api/me/route.ts` |
| Avatar | 8 capacetes desenhados em SVG, nas cores da Ferrari e da Itália | `src/lib/avatars.ts`, `src/components/HelmetAvatar.tsx` |
| Acompanha a F1 desde | Ano em que começou a acompanhar a F1 (opcional; nem todo mundo aqui é tifoso) | `fanSince` |
| Newsletter por assunto | F1 e WEC, só F1 ou só WEC; o envio filtra pela categoria do post | `newsletterTopic`; `subscribers` em `src/lib/newsletter/send.ts` |

Por que o avatar não é foto: foto é dado pessoal (LGPD), precisa de moderação e ocupa
armazenamento. Capacetes prontos não têm nenhum desses custos.

O dashboard do painel agora conta **todos** os pilotos acompanhados ("Pilotos mais
acompanhados"), não só o principal.

### Conceitos

| Conceito | Onde ver |
| --- | --- |
| Relação "muitos" (`hasMany`) e a tabela `fans_rels` que o Payload cria | `Fans.ts` e a migração `*_conta_completa.ts` |
| Validar no servidor o que vem do formulário (ids existem, sem repetir, no máximo 2) | `updateProfile` em `src/app/(site)/conta/actions.ts` |
| Rádio escondido + cartão visível (`sr-only` e `has-[:checked]`) | `chipClass` em `AccountForms.tsx` |
| `UNION ALL` para contar de duas origens | consulta de pilotos em `src/lib/admin/stats.ts` |
| Filtrar destinatários no SQL | `subscribers` em `send.ts` |

## Home como vitrine do site

A home ganhou um resumo de cada página, com link para a versão completa:

| Bloco | O que mostra | Leva para |
| --- | --- | --- |
| Convite (visitante) | O que a conta dá, com prévia do card do piloto | `/entrar?modo=criar` |
| Última corrida | Pódio e como foram as Ferraris | `/gp/[slug]` |
| Temporada | Ferrari em números + top 5 de pilotos e equipes (Ferrari destacada) | `/classificacao` |
| Nossos pilotos | Hamilton e Leclerc com posição, pontos, vitórias e pódios | `/pilotos/[slug]` |
| Ferrari no WEC | Carros #50, #51 e #83, última etapa e próxima | `/wec` |
| Próximas corridas | F1 e WEC juntas, em ordem de data | `/calendario` |

Sem dados (entre temporadas, WEC ainda não cadastrado), cada bloco mostra um aviso em
vez de sumir ou quebrar. Tudo vem do nosso banco, que os robôs mantêm atualizado: os
ADMs não precisam mexer em nada.

| Arquivo | Papel |
| --- | --- |
| `src/lib/home.ts` | Busca tudo de uma vez (`getHomeF1`, `getHomeWec`) e monta a agenda (`listUpcoming`) |
| `src/components/home/*` | Um componente por bloco, só exibição |
| `src/components/SectionHeading.tsx` | Título padrão das seções |
| `src/lib/use-signed-in.ts` | `useSessionState`: `null` enquanto não sabe se está logado (evita o convite piscar) |

### Conceitos

| Conceito | Onde ver |
| --- | --- |
| `Promise.all`: buscas em paralelo | `Home` em `src/app/(site)/page.tsx` |
| Consulta por campo de relação (`'team.slug'`) | pódios da Ferrari em `getHomeF1` |
| Componentes puros: nada de `Date.now()` ao desenhar (regra `react-hooks/purity`) | `listUpcoming` recebe `now` como parâmetro |
| Estado "ainda não sei" (`null`) além de sim/não | `useSessionState` |

## Painel no celular e no iPad

O painel (`/admin`) agora funciona melhor no toque:

| Mudança | Por quê |
| --- | --- |
| Barra de atalhos no rodapé (Início, Posts, Novo, Torcedores, Menu) até 1024px | No celular e no iPad em pé, o menu lateral fica escondido atrás do ☰; os atalhos ficam a um toque |
| A barra some enquanto você digita | O teclado já ocupa metade da tela |
| Campos com letra de 16px em telas de toque | Abaixo de 16px, o Safari do iPhone/iPad dá zoom sozinho ao tocar no campo |
| Botões, itens do menu, paginação e caixas de seleção maiores no toque | Alvo confortável para o dedo (~44px) |
| Nas listas, a coluna do nome fica presa à esquerda ao rolar para o lado | Não perder de vista de quem é cada linha |
| Visão geral: rótulos quebram linha, botões do topo dividem a largura | Nada cortado com "…" na tela estreita |

No computador, nada mudou.

| Arquivo | Papel |
| --- | --- |
| `src/components/admin/MobileBar.tsx` (+ `.module.css`) | A barra; entra em `admin.components.header` no `payload.config.ts` |
| `src/app/(payload)/custom.scss` | Regras de toque, espaço para a barra e coluna presa nas listas |

### Conceitos

| Conceito | Onde ver |
| --- | --- |
| `@media (pointer: coarse)`: "a tela é de toque", diferente de "a tela é pequena" | `custom.scss` (um iPad é largo, mas é de toque) |
| `position: sticky` + `z-index` dentro de uma tabela que rola | coluna presa nas listas |
| `:has()`: o pai reage ao estado de um filho (campo em foco → barra some) | `custom.scss` |
| `env(safe-area-inset-bottom)`: espaço da barrinha do iPhone | `MobileBar.module.css` |
| Camadas do CSS (`@layer`): o CSS do Payload fica numa camada, o nosso ganha sem `!important` | comentário no `custom.scss` |
| `useNav()` do `@payloadcms/ui`: abrir o menu do Payload pelo nosso botão | `MobileBar.tsx` |

## Dashboard: pilotos, WEC e anos

| Seção | O que mostra |
| --- | --- |
| Pilotos mais acompanhados | Todos os pilotos com pelo menos 1 seguidor, separando quem escolheu como principal de quem "também acompanha"; no fim, os que ninguém acompanha |
| WEC | Quantos escolheram carro, quantos não escolheram e o ranking #50, #51 e #83 |
| Desde quando acompanham a F1 | Um gráfico com uma barra por ano, o total por década e o ano mais citado |

"Não acompanham" o WEC são os perfis **sem carro escolhido**: pode incluir quem só não
atualizou o perfil.

| Arquivo | Papel |
| --- | --- |
| `src/lib/admin/stats.ts` | As consultas (`drivers`, `wecCars`, `years`) |
| `src/components/admin/DashboardSections.tsx` | O desenho das três seções |

### Conceitos

| Conceito | Onde ver |
| --- | --- |
| `left join` a partir dos pilotos: traz também quem tem zero seguidores | consulta `drivers` em `stats.ts` |
| `count(*) filter (where …)`: duas contagens na mesma consulta | `count` e `main` em `stats.ts` |
| Preencher os anos vazios com zero, para a distância entre as barras ser verdadeira | `fillYears` em `stats.ts` |
| `columns: 2`: lista que continua na coluna ao lado | `.drivers` em `Dashboard.module.css` |

## Home e /pilotos: os mais escolhidos

A seção "Os mais escolhidos pela torcida" é a versão pública do quadro do painel: os 10
primeiros, só com totais. Aparece na home (entre o seu piloto e o bolão) e em `/pilotos`; as
duas páginas se refazem a cada hora.

| Arquivo | Papel |
| --- | --- |
| `src/lib/f1/followers.ts` | A consulta, usada pelo painel **e** pelo site (uma fonte só, números iguais) |
| `src/components/f1/TopDrivers.tsx` | O desenho da seção |
