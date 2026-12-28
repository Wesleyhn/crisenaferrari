# Fase 9 — Perfil para compartilhar

Cada torcedor pode ativar um link próprio, `/torcedor/nickname`, com avatar, pilotos, carro do
WEC, desde quando acompanha a F1 e posição no bolão. Colado no WhatsApp, vira um cartão.

```
/conta: "Ativar perfil público" ──► grava a data (publicProfileAt)
                                     │
link no WhatsApp ──► /torcedor/nick ─┼─► página (gerada a cada visita)
                                     └─► opengraph-image (PNG desenhado na hora)
```

| Arquivo | Papel |
| --- | --- |
| `src/app/(site)/conta/PublicProfile.tsx` | Ativar, compartilhar, copiar e desativar |
| `src/app/(site)/conta/actions.ts` | `setPublicProfile`, e o nickname em `updateProfile` |
| `src/lib/nickname.ts` | Regras do nickname (com testes em `nickname.test.ts`) |
| `src/lib/fan-profile.ts` | Dados do perfil, usados pela home de quem está logado e pela página pública |
| `src/app/(site)/torcedor/[handle]/page.tsx` | A página |
| `src/app/(site)/torcedor/[handle]/opengraph-image.tsx` | O cartão da prévia |

## Decisões

- **Nasce desligado (LGPD).** Só o dono liga; a data guardada é a prova do consentimento.
- **Desligado, bloqueado e inexistente dão o mesmo 404**: ninguém descobre se a pessoa tem conta.
- **Trocar o nickname troca o link**, e o antigo fica livre para outra pessoa.
- **Fora do Google** (`noindex`): só vê quem recebe o link.
- **Sem cache na página**: desativou, saiu do ar. A prévia que o WhatsApp já guardou fica lá.
- **Foto do piloto fora do ar não quebra o cartão**: depois de 2,5 s ele sai sem foto.

## Nickname e nome

| | Nickname (`handle`) | Nome e sobrenome (`displayName`) |
| --- | --- | --- |
| Quem vê | Todo mundo | Só a própria pessoa, em /conta |
| Repete? | Não | Pode repetir |
| Onde aparece | Bolão, perfil público, cartão, painel | "Forza, …!" de quem está logado |

- **Quem garante que não repete é o banco** (índice único). A consulta antes de salvar só serve para
  dar uma mensagem boa: duas pessoas podem pedir o mesmo nickname no mesmo instante.
- **Sempre minúsculo**: `Tifosi` e `tifosi` são o mesmo, para ninguém imitar ninguém.
- **Sem nickname não joga no bolão nem ativa o perfil.** Não criamos um automático a partir do nome,
  porque isso publicaria um dado que a pessoa não escolheu mostrar.
- **O painel não lê o nome** (`access.read` do campo em `Fans.ts`). Um ADM pode apagar um nickname ofensivo.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Rota dinâmica `[handle]` e `notFound()` | `torcedor/[handle]/page.tsx` |
| Open Graph e `generateMetadata` | mesma página |
| `ImageResponse`: JSX que vira PNG | `opengraph-image.tsx` |
| Web Share API, com cópia do link como plano B | `PublicProfile.tsx` |
| Consentimento como data, não como sim/não | `publicProfileAt` em `Fans.ts` |
| Uma função, dois usos | `buildFanProfile` |
| Índice único e corrida entre dois pedidos | `updateProfile` em `actions.ts` |
| Permissão por campo no Payload | `displayName` em `Fans.ts` |
