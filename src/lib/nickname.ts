// Nickname: o nome público do torcedor (perfil, bolão e, no futuro, comentários).
// É único e também é o endereço: @ze_da_curva → /torcedor/ze_da_curva.
// Sem import nenhum: a tela, o servidor e os testes usam as mesmas regras.
export const NICKNAME_MIN = 3
export const NICKNAME_MAX = 20

// Nomes que fariam alguém se passar pelo site ou pela equipe.
const RESERVED = new Set([
  'adm', 'adms', 'admin', 'administrador', 'moderador', 'equipe', 'suporte', 'oficial', 'torcedor',
  'crisenaferrari', 'crise_na_ferrari', 'crise-na-ferrari', 'criseferrari', 'ferrari', 'scuderiaferrari',
])

// Como fica guardado: minúsculo e sem @. Assim "Tifosi" e "tifosi" são o mesmo nickname.
export const cleanNickname = (value: unknown) =>
  typeof value === 'string' ? value.trim().replace(/^@/, '').toLowerCase() : ''

// Recebe o nickname já limpo. Devolve a mensagem do problema, ou null se está certo.
export function nicknameProblem(nickname: string): string | null {
  if (nickname.length < NICKNAME_MIN || nickname.length > NICKNAME_MAX) {
    return `O nickname precisa ter de ${NICKNAME_MIN} a ${NICKNAME_MAX} caracteres.`
  }
  if (!/^[a-z0-9_-]+$/.test(nickname)) return 'No nickname, use só letras sem acento, números, hífen ou _.'
  if (!/[a-z0-9]/.test(nickname)) return 'O nickname precisa ter pelo menos uma letra ou número.'
  if (RESERVED.has(nickname)) return 'Este nickname é reservado. Escolha outro.'
  return null
}
