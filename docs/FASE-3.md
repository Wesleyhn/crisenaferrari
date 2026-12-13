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

## Falta
### Você, na Vercel (antes de enviar o branch)
- [ ] **Settings → Environment Variables → `CRON_SECRET`**: gere com `openssl rand -hex 32`,
      marque **Sensitive** e só **Production** (o cron só roda em produção).

### Próximos passos (código)
- [ ] Páginas `/calendario` (com contagem regressiva), `/classificacao`, `/pilotos/[slug]`, `/gp/[slug]`.
- [ ] Ligar posts a pilotos e GPs ("posts sobre Leclerc").
- [ ] Opcional: gráficos de ritmo com Python + FastF1.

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

Cursos da Alura que ajudam: SQL com PostgreSQL (JOIN, GROUP BY), consumo de APIs REST
com JavaScript/TypeScript e Node.js.
