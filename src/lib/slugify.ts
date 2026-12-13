// "Análise do GP de São Paulo!" → "analise-do-gp-de-sao-paulo"
// (o slugify padrão do Payload apagaria as letras acentuadas)
export const slugifyPtBr = (value: unknown) =>
  typeof value === 'string'
    ? value
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '') // remove acentos
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    : undefined
