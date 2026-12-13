# Fase 2: blog com painel dos ADMs (Payload CMS + Supabase)

O Payload roda dentro do próprio Next: o painel fica em `/admin`, a API em `/api`
e os dados no Postgres da Supabase. Os ADMs escrevem sem mexer em código.

## Feito
- [x] Payload 3.96 instalado no projeto Next (Node 24.22+, ver `.nvmrc`).
- [x] Coleções: **Posts** (com rascunho), **Imagens** e **Usuários** (admin e editor).
- [x] Painel em português; o primeiro usuário criado vira admin.
- [x] Páginas `/blog` e `/blog/[slug]`, atualizadas sozinhas quando um post é publicado.
- [x] Card "Blog" na home.
- [x] Banco: tabelas criadas pelas migrações em `src/migrations/`, com RLS ligado
      (a chave pública da Supabase não acessa nada).

## Falta (você, nos painéis)
### 1. Seu usuário admin
- [ ] Rode `npm run dev`, abra http://localhost:3000/admin e crie **o seu** usuário.
      Ele vai direto para o banco da Supabase, então já vale para o site no ar.

### 2. Vercel → Settings → Environment Variables
- [ ] `DATABASE_URL`: o mesmo do seu `.env` (Production e Preview).
- [ ] `PAYLOAD_SECRET`: gere um **novo** com `openssl rand -hex 32` (Production e Preview).
- [ ] `NEXT_PUBLIC_SERVER_URL`: `https://crisenaferrari.com.br` (**só** Production).

### 3. Vercel → Storage → Create → Blob
- [ ] Crie um Blob Store e conecte ao projeto `crisenaferrari`. A Vercel cria o
      `BLOB_READ_WRITE_TOKEN` sozinha. Sem ele, as imagens enviadas no site no ar se perdem.

### 4. Publicar
- [ ] Me avise para enviar o branch `fase-2-blog` e conferir a prévia antes de ir para a `main`.

## Fluxo de trabalho com o banco
```bash
npm run dev               # painel em http://localhost:3000/admin
npm run migrate:create    # mudou uma coleção? gera a migração em src/migrations/
npm run migrate           # aplica as migrações pendentes no banco
npm run generate:types    # atualiza src/payload-types.ts depois de mudar coleções
```
Na Vercel, `npm run ci` roda `migrate` antes de cada build (ver `vercel.json`).

## Guia de estudo: onde cada conceito aparece
| Conceito | Onde ver |
| --- | --- |
| Configuração do CMS | `src/payload.config.ts` |
| Coleções (o "modelo" dos dados) | `src/collections/Posts.ts`, `Media.ts`, `Users.ts` |
| Controle de acesso (quem pode o quê) | `src/access/index.ts` |
| Hooks (código que roda ao salvar) | `hooks` em `Posts.ts` (revalidação) e `Users.ts` (primeiro admin) |
| Rascunhos e versões | `versions: { drafts: true }` em `Posts.ts` |
| Relações entre dados | `author` (→ usuários) e `coverImage` (→ imagens) em `Posts.ts` |
| Migrações de banco (SQL versionado) | `src/migrations/` |
| Variáveis de ambiente e segredos | `.env.example` (o `.env` real nunca vai para o Git) |
| Buscar dados no servidor (Local API) | `src/lib/payload.ts` |
| Rotas dinâmicas `[slug]` | `src/app/(site)/blog/[slug]/page.tsx` |
| `generateStaticParams` e `generateMetadata` | mesmo arquivo acima |
| Revalidação sob demanda (ISR) | `revalidatePath` em `Posts.ts` |
| Route groups `(site)` e `(payload)` | `src/app/` (dois layouts raiz, URLs iguais) |
| 404 global com dois layouts | `src/app/global-not-found.tsx` |
| Row Level Security (Postgres/Supabase) | final do `up` em `src/migrations/*_inicial.ts` |

Cursos da Alura que ajudam: SQL e PostgreSQL, modelagem de dados, Next.js (rotas
dinâmicas, cache e revalidação) e autenticação/autorização.
