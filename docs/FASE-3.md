# Fase 3: dados da F1

**Objetivo:** o site se atualiza sozinho depois de cada GP.
**Pronto quando:** termina um GP e, sem ninguém mexer, a classificação e a página dos
pilotos aparecem atualizadas no dia seguinte.

## Como funciona
```
API Jolpica  ─┐                                      ┌─ /calendario
(calendário,  │   robô (todo dia, 6h de Brasília)    │  /classificacao
 resultados,  ├─► src/lib/f1/sync.ts  ──► Postgres ──┤  /pilotos/[slug]
 classificação)│   via /api/cron/sync-f1  (Supabase) │  /gp/[slug]
API OpenF1   ─┘                                      └─ (páginas leem só do banco)
(foto e cor)
```
O site **nunca** chama as APIs quando alguém abre uma página: elas têm limite de uso
(a Jolpica aceita ~500 chamadas por hora). O robô copia os dados uma vez por dia.

## Feito
- [x] APIs exploradas: Jolpica (calendário, resultados, sprint, classificação) e OpenF1 (foto, cor).
- [x] Tabelas (coleções do Payload, grupo "Dados da F1" no painel):

  | Tabela | Uma linha por… | Exemplo |
  | --- | --- | --- |
  | `teams` | equipe | Ferrari, cor `ED1131` |
  | `drivers` | piloto | Charles Leclerc, LEC, 16 |
  | `races` | GP | GP do Brasil 2026, horários de cada sessão |
  | `results` | piloto em cada corrida/sprint | Leclerc, GP do Brasil, P3, 15 pts |
  | `driver_standings` | piloto por temporada | 6º, 262 pts |
  | `team_standings` | equipe por temporada | Ferrari 2ª, 545 pts |

- [x] Robô de sincronização com **upsert** e **idempotência** (`apiId` único + compara antes de gravar).
- [x] Rota protegida `/api/cron/sync-f1` (chave `CRON_SECRET`) e cron diário em `vercel.json`.
- [x] Carga inicial da temporada 2026: 23 GPs, 638 resultados, classificações.
      Rodar de novo: 0 criados, 0 alterados (idempotente ✔).
- [x] Conferência em SQL: soma dos pontos da Ferrari nos resultados = classificação oficial (545).

- [x] `CRON_SECRET` em Production na Vercel; robô em produção desde 13/12/2026.
- [x] Páginas (todas estáticas, lidas do nosso banco):

  | Página | O que mostra |
  | --- | --- |
  | `/calendario` | GPs da temporada, vencedor de cada um, próximo GP com contagem regressiva |
  | `/calendario/[temporada]` | O mesmo para temporadas anteriores (ex.: `/calendario/2026`) |
  | `/classificacao` | Mundial de pilotos (com diferença para o líder) e de construtores |
  | `/pilotos` | Cards de todos os pilotos, com foto e cor da equipe |
  | `/pilotos/[slug]` | Números do piloto na temporada e resultado em cada GP |
  | `/gp/[slug]` | Programação em horário de Brasília, resultado da corrida e da sprint |

- [x] Menu no topo do site (Calendário, Classificação, Pilotos, Blog).

- [x] Posts ligados a pilotos e GPs: campos **Pilotos** e **GPs** na barra lateral do post.
      O post aparece em "Posts sobre…" na página de cada piloto/GP marcado, e ganha o bloco
      "Neste post" com links para eles.

**Fase 3 concluída.**

## Opcional (depois)
- [ ] Gráficos de ritmo com Python + FastF1.

## Como marcar um post (ADMs)
1. No painel, abra o post → barra lateral → **Pilotos** e/ou **GPs**.
2. Escolha quantos quiser (os GPs aparecem com o ano: "GP do Brasil 2026").
3. Publique. As páginas do piloto e do GP se atualizam na hora.

## Comandos
```bash
npm run f1:sync               # igual ao cron: calendário, GPs recentes e classificação
npm run f1:sync -- full       # carga completa da temporada atual
npm run f1:sync -- 2025 full  # outra temporada
```
Testar a rota localmente (com o `CRON_SECRET` do seu `.env`):
```bash
curl -H "Authorization: Bearer SEU_CRON_SECRET" http://localhost:3000/api/cron/sync-f1
```

## Pratique SQL no editor da Supabase
```sql
-- Classificação de pilotos (JOIN liga tabelas pelas chaves estrangeiras)
select ds.position, d.full_name, t.name as equipe, ds.points
from driver_standings ds
join drivers d on d.id = ds.driver_id
left join teams t on t.id = ds.team_id
where ds.season = 2026
order by ds.position;

-- Posts e os pilotos marcados neles (tabela N:N posts_rels no meio)
select p.title, d.full_name
from posts p
join posts_rels pr on pr.parent_id = p.id and pr.path = 'drivers'
join drivers d on d.id = pr.drivers_id;

-- Vitórias de cada piloto da Ferrari (GROUP BY agrupa, COUNT conta)
select d.full_name, count(*) as vitorias
from results r
join drivers d on d.id = r.driver_id
join teams t on t.id = r.team_id
where t.slug = 'ferrari' and r.type = 'race' and r.position = 1
group by d.full_name;
```

## Guia de estudo: onde cada conceito aparece
| Conceito | Onde ver |
| --- | --- |
| Consumir API REST, `fetch`, JSON tipado | `src/lib/f1/jolpica.ts` |
| Paginação (`limit`/`offset`) | `getAllPages` em `jolpica.ts` |
| Limite de uso, 429/403 e nova tentativa | `get` em `jolpica.ts` |
| ETL (extrair, transformar, carregar) | `src/lib/f1/sync.ts` |
| Upsert e idempotência | `upsert` e `sameData` em `sync.ts` + `unique: true` nas coleções |
| Chaves estrangeiras e tabela "do meio" | `src/collections/f1/Results.ts` (GP + piloto + equipe) |
| Índices no banco | `index: true` / `unique: true` nas coleções → `CREATE INDEX` na migração |
| Route Handler (rota que devolve JSON) | `src/app/api/cron/sync-f1/route.ts` |
| Autenticação por chave secreta | `isAuthorized` na rota (comparação em tempo constante) |
| Cron job | `crons` em `vercel.json` (formato `minuto hora dia mês dia-da-semana`) |
| Falhar com elegância | `fetchDriverExtras` em `openf1.ts` (sem foto não derruba o robô) |
| Camada de consultas (separar banco da tela) | `src/lib/f1/queries.ts` |
| `cache` do React (uma consulta por página) | `getDriverBySlug` usado em `generateMetadata` e na página |
| Rotas dinâmicas + `generateStaticParams` | `src/app/(site)/pilotos/[slug]/page.tsx` e `gp/[slug]` |
| Revalidação por tempo (`revalidate = 3600`) | `/calendario` e `/gp/[slug]` (o "próximo GP" vira sozinho) |
| Componente de cliente e relógio | `src/components/f1/Countdown.tsx` (`'use client'` + `useSyncExternalStore`) |
| Tabelas acessíveis (`caption`, `scope`) | `src/components/f1/ResultsTable.tsx` |
| Tradução e fuso horário (`Intl`, `toLocaleString`) | `src/lib/f1/format.ts` |
| Componente reaproveitável | `src/components/PageIntro.tsx` (topo de todas as páginas novas) |
| Relação muitos-para-muitos (N:N) | campos `drivers`/`races` em `Posts.ts` → linhas na tabela `posts_rels` |
| Consultar pela relação | `getPostsAbout` em `src/lib/payload.ts` (`{ drivers: { in: [id] } }`) |
| Migração com ajuste de dados | `UPDATE races SET title = ...` em `src/migrations/*posts_pilotos_gps.ts` |

Cursos da Alura que ajudam: SQL com PostgreSQL (JOIN, GROUP BY), consumo de APIs REST
com JavaScript/TypeScript e Node.js.

## Virada de ano

O calendário novo sai meses antes da 1ª corrida. Por isso existem duas "temporadas atuais"
em `src/lib/f1/queries.ts`:

| Função | Responde | Usada em |
| --- | --- | --- |
| `getCurrentSeason` | a mais recente com GPs | calendário, próximos GPs, agenda da home, bolão |
| `getStandingsSeason` | a mais recente com pontos | classificação, pilotos, números da home, perfis |

Nas férias elas são diferentes (calendário de 2027, classificação de 2026); na 1ª corrida
com resultado, voltam a ser a mesma sozinhas.

Se a Jolpica ainda não tiver a temporada nova, dá para cadastrar os GPs antes:

```bash
npm run f1:calendario             # mostra os 24 GPs de 2027, sem gravar
npm run f1:calendario -- gravar   # grava os que faltam (nunca altera os que existem)
```

Quando a Jolpica publicar, o robô encontra as mesmas linhas pelo `apiId` ("2027-1") e passa
a cuidar delas. O script usa a mesma função `raceData` do robô, para os dois gravarem igual.

## Páginas do X nos pilotos

Na página de cada piloto, a seção "Para acompanhar no X" indica até 3 perfis de fãs ou de notícias.
Piloto sem indicação não mostra a seção.

**Cadastrar** (só admin): painel → Dados da F1 → Pilotos → o piloto → **Páginas do X que indicamos**.
Pode colar o link do perfil: o site guarda só o @ (`src/lib/x-handle.ts`) e monta o endereço sozinho,
então não dá para apontar para outro site por engano. A página do piloto se refaz ao salvar.

- **Combine com a página antes** e use um critério igual para todas: ativa, em português, com fontes.
- **Revise de tempos em tempos**: perfis mudam de nome, param ou são vendidos.
- O robô não apaga as indicações: ele só grava os campos que vêm da API.
- São só links. Embutir os posts deixaria a página pesada, e o X rastrearia o visitante.
