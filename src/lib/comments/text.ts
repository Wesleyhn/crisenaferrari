// Regras do texto do comentário. Sem imports: a tela, o servidor e os testes usam as mesmas.
export const COMMENT_MAX = 1000

// Tira caracteres de controle e linhas em branco demais (ninguém ocupa a tela só com Enter).
export const cleanComment = (value: unknown) =>
  typeof value === 'string'
    ? value
        .replace(/\r\n?/g, '\n')
        .replace(/[^\S\n]+\n/g, '\n')
        // controles e marcas que invertem a direção do texto (usadas para disfarçar palavras)
        .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
    : ''

// Recebe o texto já limpo. Devolve a mensagem do problema, ou null se está certo.
export function commentProblem(text: string): string | null {
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(text)) return 'Escreva alguma coisa antes de enviar.'
  if (text.length > COMMENT_MAX) return `O comentário pode ter até ${COMMENT_MAX} caracteres.`
  return null
}
