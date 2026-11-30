// ============================================================
//  ANÁLISES DA TEMPORADA
//  Para adicionar uma análise, copie um bloco { ... } e preencha.
//  A página agrupa sozinha por GP e ordena pela etapa e pela data.
//
//  round  → número da etapa (1, 2, 3...)
//  gp     → nome do GP como vai aparecer no site
//  date   → data do tweet no formato 'AAAA-MM-DD'
//  tag    → opcional: 'Pré-corrida', 'Classificação', 'Corrida', 'Pós-corrida'...
//  text   → o texto (ou um resumo) da análise
//  url    → link do tweet (no X: "Compartilhar" → "Copiar link")
//  image  → opcional: coloque a imagem em src/assets/analises/,
//           importe no topo deste arquivo e use aqui.
//
//  ⚠️ Os itens abaixo são EXEMPLOS: troque pelos tweets reais.
// ============================================================

export type Analise = {
  round: number
  gp: string
  date: string
  tag?: string
  text: string
  url: string
  image?: string
}

export const SEASON = 2026

export const analises: Analise[] = [
  {
    round: 6,
    gp: 'GP de Monaco',
    date: '2026-06-07',
    tag: 'Pós-corrida',
    text: '🇲🇨 | O fim de semana de Leclerc em Mônaco em três atos.\n\nSexta: reclama dos freios.\nSábado: bate em Q3 por inconsistência nos freios, larga quarto.\n Domingo: bate na relargada do safety car, DNF, e deixa o rádio falar por ele. \n\n ‘Honestamente, não vou aceitar a maldita culpa. Esses malditos freios.’',
    url: 'https://x.com/criseferrari_/status/2063655899072217344?a=DP-DPkb9CrFWiqNOinE&s=20',
  },
  {
    round: 6,
    gp: 'GP de Monaco',
    date: '2026-06-08',
    tag: 'Pós-corrida',
    text: '🇲🇨 | A história dos freios da Ferrari em Mônaco tem mais camadas do que parece.\n\nHamilton sofria com os freios desde 2025. \n\n Em Suzuka, silenciosamente, a Ferrari aprovou uma mudança. \n\n Leclerc resistiu à mudança. Escolheu entrar em Mônaco com os freios que conhecia. \n\n - Honestamente, não vou aceitar a maldita culpa. Esses malditos freios \n\n Para Barcelona, a decisão está tomada: Leclerc adota a configuração de Hamilton com discos Carbon Industries a partir da próxima corrida. ￼',
    url: 'https://x.com/criseferrari_/status/2063929404477096050?a=Y2JX9tPhVKQuQD6dozY&s=20',
  },
  {
    round: 7,
    gp: 'GP de Barcelona',
    date: '2026-06-11',
    tag: 'Pré-corrida',
    text: '🇪🇸 | Barcelona é o GP mais revelador da temporada.\n\nUm carro que funciona aqui funciona em qualquer lugar.\n\n Leclerc estreia a configuração de freios de Hamilton após o desastre de Mônaco. \n\n A vitória ainda depende do motor, e o motor depende do ADUO, que chega depois.',
    url: 'https://x.com/criseferrari_/status/2065011101163528650?a=7VNBmejXsuBgipbjxh4&s=20',
  },
  {
    round: 7,
    gp: 'GP de Barcelona',
    date: '2026-06-07',
    tag: 'Pré-corrida',
    text: '🇪🇸 | Barcelona é o GP mais importante da temporada até agora para a Ferrari.\n\nA equipe traz seu segundo grande pacote de upgrades de 2026.\n\n O ganho estimado internamente: dois décimos por volta.',
    url: 'https://x.com/criseferrari_/status/2063654051229675725?a=3IfOjm-FM9LLlUT5DRw&s=20',
  },
  {
    round: 7,
    gp: 'GP de Barcelona',
    date: '2026-06-14',
    tag: 'Pós-corrida',
    text: '🇪🇸 | Por que vencer em Barcelona vale mais do que vencer em qualquer outro lugar?\n\n Alta velocidade que exige downforce, média que exige equilíbrio, setor final técnico, retas que expõem motor fraco. \n\n Foi o mais completo e exigente do calendário, e o pacote de oito atualizações entregou exatamente onde mais importava.',
    url: 'https://x.com/criseferrari_/status/2066186944497713468?a=hX3Jgn2a55JH6V8ulDc&s=20',
  },
  {
    round: 8,
    gp: 'GP da Austria',
    date: '2026-06-26',
    tag: 'Pré-corrida',
    text: '🇦🇹 | O que podemos esperar da Ferrari na Áustria?\n\nTrês retas, altitude, prêmio para potência e gerenciamento de energia, exatamente onde a Ferrari mais sofre e a Mercedes brilha. \n\n Se a Ferrari brigar pelo pódio aqui, é sinal de que a recuperação é estrutural, não pontual.',
    url: 'https://x.com/criseferrari_/status/2070451955135033686?a=frrOf9Nd25gVM0DV-sU&s=20',
  },
  {
    round: 8,
    gp: 'GP da Austria',
    date: '2026-06-27',
    tag: 'Pré-corrida',
    text: '🇦🇹 | Largando de P2 e P3, a chave da corrida será estratégia, não ritmo puro. \n\n A degradação na Áustria é térmica, e o controle de temperatura de motor e pneu da SF-26 pode ser a nossa maior força.\n\n Sendo realista, a Ferrari briga pelo pódio, e o pódio aqui já seria grande, porque a Áustria, no papel, não é nosso circuito.',
    url: 'https://x.com/criseferrari_/status/2071012795076755812?a=KYvWQe-Dl4KbSNM66xY&s=20',
  },
  {
    round: 8,
    gp: 'GP da Austria',
    date: '2026-06-28',
    tag: 'Pós-corrida',
    text: '🇦🇹 | Panorama da Áustria. \n\n A realidade do circuito pesou. As três retas longas expuseram o déficit do nosso motor. \n\n O salto real de potência só vem com o ADUO 2, depois do verão europeu.',
    url: 'https://x.com/criseferrari_/status/2071244570986152342?a=p29A3_SSOnkeODZ7jPM&s=20',
  },
  

]
