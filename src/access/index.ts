import type { Access, AccessArgs, FieldAccess } from 'payload'

// Funções de acesso: decidem quem pode ler, criar, editar e apagar cada coisa.
// Payload chama essas funções em toda requisição, tanto no painel quanto na API.

// Qualquer pessoa logada no painel (admin ou editor).
export const loggedIn = ({ req: { user } }: AccessArgs): boolean => Boolean(user)

// Só quem tem a função "admin".
export const isAdmin = ({ req: { user } }: AccessArgs): boolean => user?.role === 'admin'

// Admin pode tudo; os outros só mexem no próprio cadastro.
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}

// Versão para campos: só admin pode alterar (ex.: a função de outra pessoa).
export const isAdminField: FieldAccess = ({ req: { user } }) => user?.role === 'admin'

// Visitantes só veem posts publicados; quem está logado vê também os rascunhos.
export const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}
