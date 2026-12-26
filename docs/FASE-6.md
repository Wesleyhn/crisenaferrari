# Fase 6 — WEC (Mundial de Endurance)

Objetivo: o site falar da Ferrari na F1 **e** no WEC (499P / 499 P2 na Hypercar),
sem mexer no que já funciona da F1.

## De onde vêm os dados

A F1 tem APIs abertas (Jolpica, OpenF1). O WEC não tinha: a cronometragem é da Al Kamel
Systems e os resultados oficiais saem em PDF/CSV. A **[OpenWEC](https://www.openwec.com)**,
um projeto independente, organiza esses arquivos numa API gratuita
([documentação](https://api.openwec.com/docs)). Ela tem tudo desde 2012, mas uma etapa só
aparece **depois** que acontece. Por isso a divisão de trabalho é:

| O quê | Quem faz |
| --- | --- |
| Calendário (etapas e horários) | ADMs, no painel, uma vez por temporada |
| Carros da Ferrari na Hypercar (#50, #51, #83) com a tripulação | **Robô**, depois da primeira corrida (ou um ADM antes, se quiser) |
| Resultado de cada corrida | **Robô do WEC**, todo dia às 7h (Brasília), com dados da OpenWEC |

Termos: a OpenWEC usa os dados da Al Kamel como uso justo, não comercial e educacional.
O site é de torcedores e não comercial; o crédito "OpenWEC / Al Kamel Systems" aparece
nas páginas. Se um dia o site tiver anúncios ou vendas, rever isso.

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
| Card "Próxima corrida" na home (F1 ou WEC, a que vier primeiro) | `src/components/NextRaceCard.tsx` |
| Migração (tabelas novas com RLS, posts antigos viram F1) | `src/migrations/*_wec.ts` |
| Robô do WEC (cliente da API + regras) | `src/lib/wec/openwec.ts`, `src/lib/wec/sync.ts` |
| Agendamento diário (Cron da Vercel) | `vercel.json`, `src/app/api/cron/sync-wec/route.ts` |
| Robô pelo terminal | `npm run wec:sync` (ver `src/scripts/sync-wec.ts`) |

As URLs da F1 (`/calendario`, `/gp/...`, `/pilotos/...`) continuam iguais: nada quebra
para quem já tinha link salvo nem para o Google.

## Como cadastrar (rotina dos ADMs)

**Uma vez por temporada** (antes de março):
1. **Dados do WEC → Carros** (opcional): se quiser os carros em `/wec` antes da primeira
   corrida, cadastre #50, #51 e #83. Senão, o robô cadastra sozinho depois da primeira
   corrida, com a tripulação que correu. Carro que já existe o robô nunca altera.
   Ferraris de clientes na LMGT3 só entram se um ADM cadastrar (em Le Mans aparecem
   equipes que não correm o ano todo); sem cadastro, elas aparecem no resultado como texto.
2. **Dados do WEC → Etapas**: uma por corrida, com nome ("6 Horas de Spa"), etapa nº,
   duração, circuito, cidade, país e horário da largada. Sessões extras (Hyperpole etc.) são opcionais.
   O endereço (`/wec/6-horas-de-spa-2027`) é gerado sozinho.
   Atalho: o calendário de 2027 está pronto em `src/scripts/wec-calendario.ts`, com os horários
   das páginas oficiais do WEC. `npm run wec:calendario` mostra o que faria e
   `npm run wec:calendario -- gravar` grava. Etapa que já existe nunca é alterada; para mudar
   um horário depois, edite no painel. Em 2028, basta trocar a temporada e a lista no arquivo.

**Depois de cada corrida**: nada. O robô roda todo dia e, quando a OpenWEC publica o
resultado (normalmente no dia seguinte), preenche a aba **Resultado**: pódio da Hypercar e
da LMGT3 e todas as Ferraris, com a posição dentro da classe. Por 5 dias ele confere de
novo, porque punições mudam a ordem. A Ferrari cadastrada em **Carros** (mesmo número) fica
ligada ao cadastro e mostra a tripulação; as outras aparecem como texto.

**Corrigir à mão**: edite a aba Resultado e salve. A etapa passa a "Manual (painel)" na
barra lateral e o robô não mexe mais nela. Para devolver ao robô, apague as linhas e salve.

Comandos úteis:

```bash
npm run wec:sync -- ver 2026 3      # o que o robô montaria para a etapa 3 de 2026 (só lê)
npm run wec:sync -- 2027 teste      # o que gravaria nas etapas de 2027, sem gravar
npm run wec:sync                    # roda de verdade (igual ao cron)
```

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
| ETL: buscar → transformar → gravar | `fetchRaceResults` → `buildResultRows` → `payload.update` em `sync.ts` |
| Função pura (fácil de testar) | `buildResultRows`: entra o JSON da API, saem as linhas, sem banco |
| `context` do Payload: avisar o hook quem está gravando | `ROBOT_CONTEXT` em `sync.ts` e o `beforeChange` de `WecEvents.ts` |
| Idempotência (rodar duas vezes não muda nada) | `normalizeRows` / `sameRows` em `sync.ts` |
| Tratar API instável (timeout, novas tentativas, 404 esperado) | `get()` em `openwec.ts` |
| Juntar dados de fontes diferentes num formato só | `UpcomingRace` e `pickUpcoming` em `NextRaceCard.tsx` |
| Componente que some quando não tem o que mostrar (`return null`) | `NextRaceCard.tsx` (entre temporadas) |
| Código compartilhado entre rotas | `src/lib/cron-auth.ts` (F1 e WEC usam a mesma checagem) |

## Próximos passos possíveis

- Newsletter: o torcedor escolhe receber F1, WEC ou os dois.
- Perfil: "Seu carro" (#50, #51 ou #83), como o "Seu piloto".
- Dashboard do painel: próxima etapa do WEC e posts por categoria.
