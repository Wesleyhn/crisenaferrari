import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { isAdmin, loggedIn } from '../../access'

// O WEC não tem API aberta como a F1 (os resultados oficiais saem em PDF),
// então estes dados são cadastrados à mão pelos ADMs no painel.
// Qualquer um lê (as páginas são públicas); quem está logado no painel edita; só admin apaga.
export const wecAccess: CollectionConfig['access'] = {
  read: () => true,
  create: loggedIn,
  update: loggedIn,
  delete: isAdmin,
}

export const wecGroup = 'Dados do WEC'

export const classOptions = [
  { label: 'Hypercar', value: 'hypercar' },
  { label: 'LMGT3', value: 'lmgt3' },
]

// As páginas do WEC são estáticas: quando algo muda no painel, mandamos o Next refazer.
export const revalidateWec = () => {
  try {
    revalidatePath('/')
    revalidatePath('/wec')
    revalidatePath('/(site)/wec/[slug]', 'page')
  } catch {
    // Fora do Next (migrações, scripts) não há páginas para refazer.
  }
}

export const wecHooks: CollectionConfig['hooks'] = {
  afterChange: [({ doc }) => (revalidateWec(), doc)],
  afterDelete: [({ doc }) => (revalidateWec(), doc)],
}
