# Fase 11 — Agenda no celular

Pedido de um seguidor: ter o calendário da F1 e do WEC no calendário do celular, com a cara do site.
Os botões ficam em `/calendario` e `/wec`, sem precisar de conta.

## Como funciona

A pessoa **assina** um endereço em vez de baixar uma cópia. De tempos em tempos o celular consulta o
endereço de novo: se um horário mudou no banco, muda no celular dela.

| Endereço | O que traz |
| --- | --- |
| `/agenda/f1.ics` | Classificações, sprints e corridas |
| `/agenda/f1-completo.ics` | O mesmo, com os treinos livres |
| `/agenda/wec.ics` | As largadas do WEC |
| `/agenda/tudo.ics` | F1 (sem treinos) e WEC |

| Arquivo | Papel |
| --- | --- |
| `src/lib/agenda/ics.ts` | Escreve o formato iCalendar: funções puras, com testes |
| `src/lib/agenda/feed.ts` | Transforma GPs e etapas do banco em eventos (títulos, textos, avisos) |
| `src/lib/agenda/options.ts` | As agendas que existem |
| `src/app/agenda/[arquivo]/route.ts` | Responde o arquivo; refeito a cada hora |
| `src/components/AgendaSubscribe.tsx` | Os botões e o passo a passo |

## O que saber

- **Não mude o `uid` de um evento nem o endereço dos arquivos.** É por eles que o celular reconhece o
  evento: com outro `uid`, ele viraria um evento novo; com outro endereço, as assinaturas parariam.
- **Android:** o Google só assina por endereço no computador. Depois aparece no celular.
- **Quem decide quando atualizar é o aplicativo.** No Google, pode demorar.
- **Avisos** (1 h antes da classificação, 30 min antes da largada) são uma sugestão: o iPhone deixa a
  pessoa escolher, e o Google costuma ignorar.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Formato de texto com regras próprias (escape, dobra de linha) | `ics.ts` |
| Bytes × letras em UTF-8 | `foldLine` |
| Guardar datas em UTC e mostrar no fuso de cada um | `utc` em `ics.ts` |
| Route Handler estático com `revalidate` | `route.ts` |
| Protocolo próprio (`webcal://`) para abrir um aplicativo | `AgendaSubscribe.tsx` |
