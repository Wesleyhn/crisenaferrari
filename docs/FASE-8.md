# Fase 8 — Bolão

Em `/bolao`, cada torcedor palpita no próximo GP: o **pódio**, **quem larga em 1º** e
**onde chegam as duas Ferraris**. O site soma os pontos e monta o ranking da temporada.

## Regras

| Acerto | Pontos |
| --- | --- |
| Piloto do pódio na posição certa (cada um) | 5 |
| Piloto no pódio, em outra posição | 2 |
| Quem larga em 1º | 5 |
| Posição exata de cada piloto da Ferrari (ou que não termina) | 5 |
| Piloto da Ferrari errando por uma posição | 2 |

Máximo de 30 por GP. No empate, vale quem tem mais acertos exatos. A sprint não conta.
Para mudar os valores, edite só o `POINTS` em `src/lib/pool/score.ts`: a página de regras
e o ranking acompanham (inclusive os GPs que já passaram).

As Ferraris são por **nome** (Hamilton e Leclerc). Palpites feitos antes disso diziam só "melhor" e "outra"
e ficam com o nome vazio no banco: para eles, `scorePick` compara melhor com melhor e outra com outra.
Quem são os dois pilotos vem da equipe deles no banco (`src/lib/pool/lineup.ts`).

"Larga em 1º" não é sempre a pole: se o mais rápido for punido, vale quem ocupou a
primeira posição do grid, que é o dado que a API traz.

## Como funciona

```
palpite aberto ──► classificação começa ──► corrida ──► robô traz o resultado ──► pontos e ranking
(dá para trocar)   (fecha; todos veem)                  (09:00 UTC, dia seguinte)  (calculados na hora)
```

| Arquivo | Papel |
| --- | --- |
| `src/lib/pool/score.ts` | Regras e contas: funções puras, sem banco |
| `src/lib/pool/score.test.ts` | Testes das regras (`npm test`) |
| `src/lib/pool/save.ts` | Qual GP está aberto; confere e grava o palpite |
| `src/lib/pool/queries.ts` | Junta palpites, resultados e torcedores no ranking |
| `src/lib/pool/popular.ts` e `popular-query.ts` | Gráfico dos palpites mais feitos (`/bolao`, home e painel): só somas |
| `src/collections/Predictions.ts` | Tabela de palpites e quem pode ler |
| `src/app/(site)/bolao/` | Página, formulário e Server Action |
| `src/components/home/PoolCard.tsx` | Convite na home |

## Decisões de segurança

- **O relógio é o do servidor.** Quem deixou a página aberta não consegue enviar depois do prazo.
- **Quem palpita vem da sessão**, nunca do formulário.
- **Ninguém espia.** Palpite de GP aberto só aparece para o dono. No painel, os ADMs só
  veem depois da largada, porque também jogam. Ninguém edita palpite.
- **O gráfico só mostra somas, a partir de 3 palpites** (`MIN_PICKS`). Com um ou dois, a soma
  entregaria o palpite de alguém. Vale também para o painel.
- **Um palpite por GP**, garantido pelo índice único (torcedor + GP) no banco.
- **LGPD:** apagar a conta apaga os palpites, na mesma transação.

## O que precisa existir para abrir

O bolão abre sozinho quando o calendário de 2027 entrar no banco. Estreantes só aparecem
na lista de pilotos depois da 1ª corrida; antes disso, um admin pode cadastrar em
**Dados da F1 → Pilotos**. O campo **ID na API** precisa ser o mesmo da Jolpica (em geral o
sobrenome, ex.: `antonelli`); com outro ID, o robô criaria o piloto de novo e os palpites
nele não pontuariam.

## Conceitos para estudar

| Conceito | Onde ver |
| --- | --- |
| Função pura e teste automático (`node --test`) | `score.ts` e `score.test.ts` |
| Dado derivado: calcular em vez de gravar | comentário no topo de `score.ts` |
| Índice único composto e condição de corrida | `indexes` em `Predictions.ts`, `catch` em `save.ts` |
| Controle de acesso que devolve um filtro | `access.read` em `Predictions.ts` |
| Hook `beforeDelete` e transação (`req`) | `Fans.ts` |
| Página dinâmica × estática | `/bolao` lê cookies; a home não |
| `refresh()` numa Server Action | `bolao/actions.ts` |
