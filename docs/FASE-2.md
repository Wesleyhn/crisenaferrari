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

- [x] Seu usuário admin criado; variáveis na Vercel (`DATABASE_URL`, `PAYLOAD_SECRET`,
      `NEXT_PUBLIC_SERVER_URL`, `BLOB_READ_WRITE_TOKEN`).
- [x] Vercel Blob **público** (o plugin do Payload não funciona com store privado).
      As imagens saem direto da CDN do Blob (`disablePayloadAccessControl`).
- [x] Seção "Últimos do blog" na home e "Posts relacionados" no fim de cada post
      (escolhidos no painel ou, na falta, os mais recentes).
- [x] Primeiro post publicado pelo painel, com capa.

**Fase 2 concluída.**

## Pendências pequenas (na Vercel, quando der)
- [ ] Editar a `BLOB_READ_WRITE_TOKEN` de **Preview** com o token do store público.
- [ ] Desconectar o store privado antigo (Storage → store antigo → Projects).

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
| Relações entre dados | `author`, `coverImage` e `relatedPosts` em `Posts.ts` |
| Componentes reaproveitáveis | `src/components/PostCard.tsx` e `PostsSection.tsx` |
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
