# Fase 6 — WEC (Mundial de Endurance)

Objetivo: o site falar da Ferrari na F1 **e** no WEC (499P / 499 P2 na Hypercar),
sem mexer no que já funciona da F1.

## Por que o WEC é cadastrado à mão

A F1 tem APIs abertas (Jolpica, OpenF1) e um robô que sincroniza tudo sozinho.
O WEC não tem: a cronometragem é da Al Kamel Systems, o ao vivo fica na assinatura
FIAWEC+ e os resultados oficiais saem em PDF. Como são só ~8 corridas por ano e
3 carros da Ferrari, o caminho mais confiável é o ADM cadastrar no painel.
Um robô que lê os PDFs pode vir depois, se valer a pena (PDF muda de formato e quebra fácil).

## O que foi feito

| Parte | Onde |
| --- | --- |
| Categoria **F1 / WEC** em cada post (barra lateral) | `src/collections/Posts.ts` (`category`) |
| Campo "Etapas do WEC" no post (aparece só se a categoria for WEC) | `Posts.ts` (`wecEvents`, `admin.condition`) |
| Selo F1/WEC nos cards e filtro Tudo / F1 / WEC no `/blog` | `PostCard.tsx`, `CategoryFilter.tsx` |
| Coleções **Etapas** e **Carros** no grupo "Dados do WEC" | `src/collections/wec/` |
| `/wec`: próxima etapa com contagem, carros da Ferrari, calendário, posts | `src/app/(site)/wec/page.tsx` |
| `/wec/[etapa]`: programação, resultado por classe, posts, anterior/próxima | `src/app/(site)/wec/[slug]/page.tsx` |
| Leituras do banco | `src/lib/wec/queries.ts` |
| Item "WEC" no menu | `src/components/SiteNav.tsx` |
| Migração (tabelas novas com RLS, posts antigos viram F1) | `src/migrations/*_wec.ts` |

As URLs da F1 (`/calendario`, `/gp/...`, `/pilotos/...`) continuam iguais: nada quebra
para quem já tinha link salvo nem para o Google.

## Como cadastrar (rotina dos ADMs)

**Uma vez por temporada** (antes de março):
1. **Dados do WEC → Carros**: um cadastro por carro da Ferrari (#50, #51, #83), com
   temporada, número, equipe, modelo, classe e tripulação.
2. **Dados do WEC → Etapas**: uma por corrida, com nome ("6 Horas de Spa"), etapa nº,
   duração, circuito, cidade, país e horário da largada. Sessões extras (Hyperpole etc.) são opcionais.
   O endereço (`/wec/6-horas-de-spa-2027`) é gerado sozinho.

**Depois de cada corrida** (~2 minutos): abra a etapa → aba **Resultado** → uma linha para
cada carro do pódio da Hypercar (e da LMGT3, se quiser) e uma para cada Ferrari.
Para Ferrari, escolha o carro em "Carro da Ferrari"; para os outros, escreva em
"Outro carro" (ex.: `#7 Toyota`). Posição vazia = abandonou.

As páginas se atualizam sozinhas ao salvar (hooks `revalidatePath`).

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Campo `select` e `enum` no Postgres | `category` em `Posts.ts` e a migração |
| Campos condicionais no painel (`admin.condition`) | `drivers`, `races`, `wecEvents` em `Posts.ts` |
| `array` (listas dentro de um documento) | tripulação em `WecCars.ts`, resultado em `WecEvents.ts` |
| Abas e linhas no formulário (`tabs`, `row`) | `WecEvents.ts` |
| Campo calculado com hook `beforeChange` | `slug` e `title` em `WecEvents.ts` |
| Reaproveitar componentes entre seções | `Countdown`, `PageIntro`, `PostsSection` no `/wec` |
| Filtro no navegador sem perder a página estática | `CategoryFilter.tsx` (recebe os cards prontos do servidor) |
| `generateStaticParams` + `revalidate` | `wec/[slug]/page.tsx` |

## Próximos passos possíveis

- Home: card de "próxima corrida" juntando F1 e WEC (a que vier primeiro).
- Newsletter: o torcedor escolhe receber F1, WEC ou os dois.
- Perfil: "Seu carro" (#50, #51 ou #83), como o "Seu piloto".
- Dashboard do painel: próxima etapa do WEC e posts por categoria.
