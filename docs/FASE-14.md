# Fase 14 — Telemetria: Raio-X da volta

Compara a melhor volta de dois pilotos na classificação e diz, em português, onde um ganhou do outro.

| Arquivo | Papel |
| --- | --- |
| `src/lib/telemetry/openf1.ts` | Busca os dados na OpenF1, com pausa entre os pedidos |
| `src/lib/telemetry/sync.ts` | O robô: guarda a melhor volta de cada piloto na tabela `telemetry_laps` |
| `src/lib/telemetry/trace.ts` | Transforma medições soltas em pontos iguais da pista |
| `src/lib/telemetry/duel.ts` | Quem ganhou, por quanto, e a frase do resumo (testes em `telemetry.test.ts`) |
| `src/lib/telemetry/corners.ts` | Nomes das curvas, por circuito |
| `src/components/telemetry/` | A tela: escolha dos pilotos, gráfico e textos |
| `src/app/(site)/telemetria/` | `/telemetria`, `/telemetria/<gp>/<piloto>-x-<piloto>` e o cartão em PNG |

## Como os dados chegam

O robô diário da F1 (`/api/cron/sync-f1`) importa um GP por vez, depois da classificação. À mão:

- `npm run f1:telemetria`: o GP mais recente que falta.
- `npm run f1:telemetria -- 5`: até 5 GPs que faltam, cerca de 1 minuto cada.
- `npm run f1:telemetria -- 2026-italia`: refaz um GP.

## Decisões

- **Grátis para todos.** A OpenF1 tem licença não comercial: a página não pode virar benefício de assinante, e o crédito fica.
- **Distância no lugar do relógio.** Dois carros nunca são medidos no mesmo instante. Somando velocidade × tempo, sabemos quantos
  metros cada um andou, e aí dá para comparar os dois na mesma curva.
- **O tempo vem dos setores oficiais, não do gráfico.** São umas 4 medições por segundo: bom para ver o jeito de pilotar, pouco
  para contar milésimos.
- **Milésimos em número inteiro.** 82.004 vira 82004, porque conta com vírgula no computador deixa sobras (0,1 + 0,2 = 0,30000000000000004).
- **O melhor tempo sai do resultado oficial**, que já desconta volta anulada por limite de pista.
- **Tudo ou nada.** O robô baixa o GP inteiro antes de gravar. Pela metade, ele pareceria pronto e nunca seria completado.
- **Cada duelo tem endereço próprio**: o botão Voltar funciona, o link vai para o grupo e a prévia mostra aquele duelo.

## Conceitos para estudar

- **Integral**: somar velocidade × tempo em pedaços pequenos dá a distância. É a "área embaixo da linha".
- **Interpolação linear**: estimar o valor entre duas medições com uma reta.
- **Limite de requisições (rate limit)** e nova tentativa com espera, para não derrubar o serviço dos outros.
- **ISR sob demanda**: são mais de 10 mil duelos possíveis. O primeiro acesso monta a página, e os próximos recebem pronta.
- **SVG com `preserveAspectRatio="none"`** e `vector-effect`: o desenho estica com a tela, e a linha não engorda.
- **Eventos de ponteiro**: um código só para mouse e dedo. O `touch-action: pan-y` deixa a página rolar.
