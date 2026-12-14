import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf, loggedIn } from '../access'

// ADMs que entram no painel (/admin). O login (e-mail e senha) vem do `auth: true`.
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuário', plural: 'Usuários' },
  auth: true,
  admin: {
    group: 'Equipe do site',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
  },
  access: {
    read: loggedIn,
    create: isAdmin, // só admin convida novos ADMs
    update: isAdminOrSelf,
    delete: isAdmin,
    admin: loggedIn, // quem pode abrir o painel
  },
  fields: [
    {
      name: 'name',
      label: 'Nome',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      label: 'Função',
      type: 'select',
      required: true,
      // Na tela de primeiro usuário ainda não há ninguém logado: o padrão vira "admin".
      // Quando um admin convida outra pessoa, o padrão é "editor".
      defaultValue: ({ user }) => (user ? 'editor' : 'admin'),
      saveToJWT: true, // deixa a função disponível em req.user sem consultar o banco
      options: [
        { label: 'Admin (gerencia usuários)', value: 'admin' },
        { label: 'Editor (escreve posts)', value: 'editor' },
      ],
      access: {
        update: isAdminField, // ninguém promove a si mesmo
      },
    },
  ],
  hooks: {
    beforeChange: [
      // O primeiro usuário criado no painel vira admin automaticamente.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) return { ...data, role: 'admin' }
        }
        return data
      },
    ],
  },
}
