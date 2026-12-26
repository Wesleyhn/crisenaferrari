# Fase 5 — Extras da comunidade

Ordem combinada: **newsletter e métricas** → bolão (feito, veja `FASE-8.md`) → comentários (feito, veja `FASE-10.md`) → enquetes.

## 1. Métricas (Vercel Web Analytics)

`<Analytics />` no layout do site (`src/app/(site)/layout.tsx`). Conta visitas por página,
país, aparelho e de onde a pessoa veio, **sem cookies** e sem identificar ninguém: cada
visitante vira um código que muda todo dia. Por isso não precisa de aviso de cookies,
só da menção na política de privacidade (já feita).

- Só conta no site publicado (no `localhost` não conta nada).
- O painel do Payload (`/admin`) fica de fora, porque tem outro layout.
- Os números ficam na aba **Analytics** do projeto na Vercel.

## 2. Newsletter

Quem tem conta liga **"Receber os posts novos por e-mail"** em `/conta` (desligado por
padrão: LGPD pede consentimento ativo). Quando um ADM **publica** um post pela primeira
vez, ele vai por e-mail para todo mundo que ligou.

```
ADM clica "Publicar" ─► hook afterChange (Posts.ts)
                         ├─ é a 1ª publicação? "Enviar por e-mail" marcado? ainda não enviado?
                         ├─ busca inscritos: fans.newsletter + auth.users.email (confirmado)
                         ├─ Resend /emails/batch: 1 e-mail por pessoa, cada um com seu link de saída
                         └─ grava "Enviado por e-mail em" no post (nunca reenvia)
```

| Parte | Arquivo |
| --- | --- |
| Caixa de inscrição | `src/app/(site)/conta/AccountForms.tsx` e `actions.ts` |
| Campos no post (sidebar) | `src/collections/Posts.ts`: "Enviar por e-mail ao publicar", "Enviado por e-mail em" |
| Envio pelo Resend | `src/lib/newsletter/send.ts` |
| HTML do e-mail | `src/lib/newsletter/template.ts` |
| Link de saída assinado | `src/lib/newsletter/token.ts` |
| Página "Sair da newsletter" | `src/app/(site)/newsletter/sair/page.tsx` |
| Botão "Cancelar inscrição" do Gmail | `src/app/api/newsletter/sair/route.ts` |
| Teste manual | `npm run newsletter:teste -- voce@exemplo.com` |

### Regras de segurança

- **Nunca reenvia**: só na transição rascunho → publicado, só se `newsletterSentAt` estiver vazio.
  Posts publicados antes da newsletter existir foram marcados como "não enviar" na migração.
- **Falha no e-mail não impede a publicação**: o erro vai para o log da Vercel.
- **Cada um recebe o seu e-mail**: ninguém vê o endereço dos outros.
- **Link de saída assinado (HMAC)**: trocar o número do id no link não funciona.
- **Abrir o link não descadastra**: antivírus e filtros "visitam" os links dos e-mails. A
  página pede um clique; o botão nativo do Gmail usa POST (RFC 8058), que robôs não fazem.
- **Bloqueados e e-mails não confirmados não recebem.**

### Configuração (você faz uma vez)

1. Resend → **API Keys → Create**, permissão *Sending access*, domínio `crisenaferrari.com.br`.
2. Coloque a chave como `RESEND_API_KEY` no `.env` e na Vercel (Production, marcada
   como *Sensitive*). É secreta: nunca começa com `NEXT_PUBLIC_`.
3. Vercel → projeto → aba **Analytics** → **Enable**.

### Como testar

1. Em `/conta`, ligue a newsletter e salve.
2. `npm run newsletter:teste -- seu@email.com` manda o post mais recente só para você.
   (No seu computador a capa não aparece, porque as imagens só existem no Blob da
   Vercel; no site publicado ela aparece.)
3. O teste de verdade é publicar o próximo post: confira "Enviado por e-mail em" na
   barra lateral e o log `Newsletter: "…" enviado para N torcedor(es)` na Vercel.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Hooks do Payload (`afterChange`, `previousDoc`, `context`) | `sendNewsletterAfterChange` em `Posts.ts` |
| Idempotência (não fazer duas vezes) | `newsletterSentAt` + checagem de transição |
| Opt-in e prova de consentimento (LGPD) | `newsletter` e `newsletterConsentAt` em `Fans.ts` |
| HMAC e comparação em tempo constante | `src/lib/newsletter/token.ts` |
| Cabeçalhos `List-Unsubscribe` (RFC 8058) | `buildMessage` em `send.ts` |
| GET seguro × POST que muda dados | `newsletter/sair/page.tsx` × `api/newsletter/sair/route.ts` |
| Envio em lote numa API HTTP | `resendBatch` em `send.ts` |
| Escapar HTML (evitar quebra/injeção) | `esc` em `template.ts` |
| Métricas sem cookies | `<Analytics />` em `(site)/layout.tsx` |

## Caiu no spam? (normal no começo)

O domínio está autenticado: DKIM (`resend._domainkey`), SPF (`send.`) e DMARC
(`_dmarc`, `p=none`). Mesmo assim, um domínio que nunca mandou e-mail não tem
"reputação", e o iCloud é o mais rígido. O que ajuda:

1. **Marcar "Não é lixo"** quando cair no spam. Cada marcação ensina o filtro.
2. **Pedir aos torcedores** que adicionem `newsletter@crisenaferrari.com.br` aos contatos.
3. **Mandar com regularidade e só para quem pediu** (já é assim: opt-in).
4. Depois de algumas semanas sem problemas, endurecer o DMARC para
   `v=DMARC1; p=quarantine; rua=mailto:...`. Isso mostra aos provedores que o domínio
   é cuidado.

O e-mail não baixa fontes de fora e não tem texto escondido com a cor do fundo:
os dois são sinais que filtros de spam usam.
