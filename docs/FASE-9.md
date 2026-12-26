# Fase 9 — Perfil para compartilhar

Cada torcedor pode ativar um link próprio, `/torcedor/nome`, com avatar, pilotos, carro do
WEC, desde quando acompanha a F1 e posição no bolão. Colado no WhatsApp, vira um cartão.

```
/conta: "Ativar perfil público" ──► grava a data (publicProfileAt) e o endereço (handle)
                                     │
link no WhatsApp ──► /torcedor/nome ─┼─► página (gerada a cada visita)
                                     └─► opengraph-image (PNG desenhado na hora)
```

| Arquivo | Papel |
| --- | --- |
| `src/app/(site)/conta/PublicProfile.tsx` | Ativar, compartilhar, copiar e desativar |
| `src/app/(site)/conta/actions.ts` | `setPublicProfile`, e o endereço novo ao trocar o nome |
| `src/lib/handle.ts` | Nome → endereço, sem repetir (`ze-da-curva-2`) |
| `src/lib/fan-profile.ts` | Dados do perfil, usados pela home (`/api/me`) e pela página pública |
| `src/app/(site)/torcedor/[handle]/page.tsx` | A página |
| `src/app/(site)/torcedor/[handle]/opengraph-image.tsx` | O cartão da prévia |

## Decisões

- **Nasce desligado (LGPD).** Só o dono liga; a data guardada é a prova do consentimento.
- **Desligado, bloqueado e inexistente dão o mesmo 404**: ninguém descobre se a pessoa tem conta.
- **Trocar o nome troca o link**, para o nome antigo não continuar aparecendo no endereço.
- **Fora do Google** (`noindex`): só vê quem recebe o link.
- **Sem cache na página**: desativou, saiu do ar. A prévia que o WhatsApp já guardou fica lá.
- **Foto do piloto fora do ar não quebra o cartão**: depois de 2,5 s ele sai sem foto.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Rota dinâmica `[handle]` e `notFound()` | `torcedor/[handle]/page.tsx` |
| Open Graph e `generateMetadata` | mesma página |
| `ImageResponse`: JSX que vira PNG | `opengraph-image.tsx` |
| Web Share API, com cópia do link como plano B | `PublicProfile.tsx` |
| Consentimento como data, não como sim/não | `publicProfileAt` em `Fans.ts` |
| Uma função, dois usos | `buildFanProfile` |
