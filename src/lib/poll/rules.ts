// Regras da enquete. Sem imports: o painel, o servidor, a tela e os testes usam as mesmas.
export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 4
// Uma torcida só aparece com pelo menos estes votos: com um ou dois, daria para saber o voto de alguém.
export const MIN_TEAM_VOTES = 5

export type PollOption = { id: string; text: string }
export type PollResults = {
  total: number
  options: { id: string; count: number; percent: number }[]
  teams: { name: string; color: string; total: number; options: { id: string; percent: number }[] }[]
}

type RawPoll = { question?: string | null; options?: { id?: string | null; text?: string | null }[] | null } | null | undefined

// A enquete pronta para mostrar, ou null se o post não tem.
export function pollOf(raw: RawPoll): { question: string; options: PollOption[] } | null {
  const question = raw?.question?.trim()
  const options = (raw?.options ?? []).flatMap((o) => (o.id && o.text?.trim() ? [{ id: o.id, text: o.text.trim() }] : []))
  return question && options.length >= MIN_OPTIONS ? { question, options } : null
}

// Para o painel: a mensagem do que falta, ou null se está certo. Tudo vazio = post sem enquete.
export function pollProblem(question: unknown, options: unknown): string | null {
  const texts = (Array.isArray(options) ? options : []).map((o) => String(o?.text ?? '').trim().toLowerCase())
  const asked = typeof question === 'string' && question.trim() !== ''
  if (!asked && texts.length === 0) return null
  if (!asked) return 'Escreva a pergunta da enquete, ou apague as respostas.'
  if (texts.length < MIN_OPTIONS || texts.length > MAX_OPTIONS) return `A enquete precisa de ${MIN_OPTIONS} a ${MAX_OPTIONS} respostas.`
  if (new Set(texts).size < texts.length) return 'Há duas respostas iguais.'
  return null
}

export type VoteRow = { option: string; team: string | null; color: string; count: number }

// Transforma as somas do banco no resultado. Voto em resposta que saiu da enquete não conta.
export function tally(optionIds: string[], rows: VoteRow[]): PollResults {
  const valid = rows.filter((r) => optionIds.includes(r.option))
  const sum = (list: VoteRow[]) => list.reduce((n, r) => n + r.count, 0)
  const share = (list: VoteRow[]) =>
    optionIds.map((id) => {
      const count = sum(list.filter((r) => r.option === id))
      return { id, count, percent: list.length ? Math.round((count / sum(list)) * 100) : 0 }
    })

  const total = sum(valid)
  const names = [...new Set(valid.flatMap((r) => (r.team ? [r.team] : [])))]
  const teams = names
    .map((name) => {
      const own = valid.filter((r) => r.team === name)
      return { name, color: own[0].color, total: sum(own), options: share(own).map(({ id, percent }) => ({ id, percent })) }
    })
    .filter((t) => t.total >= MIN_TEAM_VOTES)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))

  // Total menos as torcidas mostradas = os votos que ficaram de fora. Se sobrar só um punhado, a conta de
  // subtrair entregaria esses votos: então a menor torcida mostrada também sai.
  const left = () => total - teams.reduce((n, t) => n + t.total, 0)
  while (teams.length > 0 && left() > 0 && left() < MIN_TEAM_VOTES) teams.pop()

  return { total, options: share(valid), teams }
}
