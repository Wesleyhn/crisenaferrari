// Primeiro acesso guiado: piloto → nickname → palpite. Função pura, testada em welcome.test.ts.
// Nada fica gravado sobre o progresso: o que falta sai dos próprios dados da conta.
export type Welcome = {
  hasDriver: boolean
  hasNickname: boolean
  canPick: boolean // há GP aberto e a conta pode jogar
  picked: boolean
}
export type Step = 1 | 2 | 3

export const PATH = '/boas-vindas'

// Quem criou a conta para votar, palpitar ou entrar numa liga escolhe só o piloto (é ele que diz a torcida) e volta para onde estava.
// Só estes endereços valem: qualquer outro devolve null e segue o caminho normal.
export const returnTo = (next: unknown): string | null =>
  typeof next === 'string' && /^\/(blog\/[a-z0-9-]+|bolao|liga\/[a-z0-9]{10})(#[a-z-]+)?$/.test(next) ? next : null

const pending = (step: Step, w: Welcome) =>
  // Sem nickname não dá para palpitar: quem pulou o passo 2 não vai para o 3.
  ({ 1: !w.hasDriver, 2: !w.hasNickname, 3: w.canPick && w.hasNickname && !w.picked })[step]

// O próximo passo que falta depois de `after` (0 = desde o começo). null = acabou.
export const nextStep = (after: number, w: Welcome): Step | null => ([1, 2, 3] as const).find((s) => s > after && pending(s, w)) ?? null

// O passo da página: o pedido no endereço, se ainda fizer sentido; senão, o primeiro que falta.
// Os passos 1 e 2 podem ser revistos (botão "Voltar") mesmo depois de feitos.
export function currentStep(requested: string | undefined, w: Welcome): Step | null {
  if (requested === '1') return 1
  if (requested === '2') return 2
  if (requested === '3' && pending(3, w)) return 3
  return nextStep(0, w)
}

export const stepHref = (step: Step | null) => (step ? `${PATH}?passo=${step}` : '/')
