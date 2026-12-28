import { slugifyPtBr } from './slugify.ts'

// Lê o conteúdo de um post (formato Lexical, do editor do painel) e tira dele o que a página precisa:
// o índice, o tempo de leitura e o bloco "Fontes" separado do texto. Funções puras, testadas em post-outline.test.ts.

type Node = { type: string; tag?: string; text?: string; anchor?: string; children?: Node[] }
type Content = { root: { children: unknown[] } }

const WORDS_PER_MINUTE = 200 // leitura em tela, em português
// Ids que a página do post já usa: um subtítulo igual não pode repeti-los.
const TAKEN = ['texto', 'fontes', 'em-resumo', 'comentarios', 'titulo-comentarios']

const isBlock = (n: Node) => ['paragraph', 'heading', 'listitem', 'quote', 'linebreak'].includes(n.type)
const textOf = (n: Node): string => (n.text ?? '') + (n.children ?? []).map(textOf).join('') + (isBlock(n) ? ' ' : '')
const isSources = (n: Node) => n.type === 'heading' && /^fontes?:?$/i.test(textOf(n).trim())

export type TocItem = { id: string; label: string }

export function outline<C extends Content>(content: C) {
  const nodes = content.root.children as Node[]

  // "Fontes" só sai do texto se for o último capítulo: o que vem depois dele também sai.
  const lastHeading = nodes.findLastIndex((n) => n.type === 'heading')
  const cut = lastHeading >= 0 && isSources(nodes[lastHeading]) ? lastHeading : nodes.length
  const sources = nodes.slice(cut + 1)
  const hasSources = sources.some((n) => textOf(n).trim())

  // Cada subtítulo ganha um endereço (#o-que-esperar). Repetido, leva um número no fim.
  const used = new Set(TAKEN)
  const toc: TocItem[] = []
  const body = nodes.slice(0, cut).map((n) => {
    const label = n.type === 'heading' ? textOf(n).trim() : ''
    if (!label) return n
    const base = slugifyPtBr(label) || 'parte'
    let anchor = base
    for (let i = 2; used.has(anchor); i++) anchor = `${base}-${i}`
    used.add(anchor)
    if (n.tag === 'h2') toc.push({ id: anchor, label })
    return { ...n, anchor }
  })

  const words = body.map(textOf).join(' ').split(/\s+/).filter(Boolean).length
  const part = (children: Node[]) => ({ ...content, root: { ...content.root, children } }) as C
  return {
    body: part(body),
    sources: hasSources ? part(sources) : null,
    toc,
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  }
}

// O campo "Em resumo" do painel: uma frase por linha. Tira linhas vazias e o marcador que alguém digitou.
export const takeawayLines = (text?: string | null) =>
  (text ?? '')
    .split('\n')
    .map((line) => line.replace(/^\s*[-•*]\s+/, '').trim())
    .filter(Boolean)
