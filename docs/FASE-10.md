# Fase 10 — Comentários no blog

Quem tem conta e nickname comenta nos posts e responde aos outros. Aparece na hora; a equipe
modera depois, no painel.

```
/blog/post (estática) ──► navegador pede /api/comentarios?post=12 ──► conversas + "quem é você"
        │
        └─ Comentar / Responder / Apagar / Denunciar ──► Server Action ──► src/lib/comments/save.ts
                                                                            (confere tudo de novo)
```

| Arquivo | Papel |
| --- | --- |
| `src/collections/Comments.ts` | A coleção e quem pode moderar |
| `src/lib/comments/text.ts` | Regras do texto (com testes em `text.test.ts`) |
| `src/lib/comments/save.ts` | Comentar, responder, apagar, denunciar |
| `src/lib/comments/queries.ts` | Monta as conversas e decide o que pode sair do servidor |
| `src/app/api/comentarios/route.ts` | Entrega os comentários ao navegador, sem cache |
| `src/app/(site)/blog/[slug]/Comments.tsx` | A tela |

## Como moderar

1. O começo do painel tem o cartão **Comentários**, com os denunciados primeiro.
2. Abra o comentário e marque **Oculto**: ele some do site, e as respostas continuam.
3. Denúncia sem motivo: esvazie **Denunciado por**.
4. Pessoa que insiste: marque **Bloqueado** no torcedor. Os comentários dela somem todos.

## Decisões

- **A página do post continua estática.** Só os comentários são pedidos na hora: um comentário novo
  não obriga a refazer a página, e o post abre rápido como antes.
- **Um nível de resposta.** Responder a uma resposta entra na mesma conversa; no celular não sobra
  largura para ir recuando.
- **Apagar com respostas deixa o lugar.** O texto e o autor somem do banco, mas fica "Comentário
  removido", para a resposta dos outros continuar fazendo sentido. Vale também ao apagar a conta.
- **A equipe oculta, mas não edita**: ninguém põe palavras na boca do torcedor.
- **O campo já mostra o seu capacete e o seu nickname**, no formato de um comentário pronto. Eles vêm em `me`, na
  resposta de `/api/comentarios`.
- **No máximo 5 comentários em 5 minutos** por pessoa, contra enxurrada.
- **Texto puro.** O React escapa tudo: HTML colado aparece como texto e nunca roda (XSS).

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Relação de uma tabela com ela mesma (`parent`) | `Comments.ts` |
| Transformar lista em árvore com `Map` | `getComments` em `queries.ts` |
| XSS e por que o React protege | comentário no topo de `Comments.tsx` |
| Limite de uso (rate limit) | `saveComment` em `save.ts` |
| Página estática + dados do navegador | `route.ts` |
| Permissão por campo | `access.update` em `Comments.ts` |
