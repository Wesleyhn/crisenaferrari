import type { CollectionConfig } from 'payload'
import { isAdmin } from '../../access'

// Regras comuns às coleções da F1: qualquer um lê (as páginas são públicas),
// mas só admin edita à mão. O robô de sincronização usa a Local API, que ignora
// essas regras, então ele consegue gravar mesmo assim.
export const f1Access: CollectionConfig['access'] = {
  read: () => true,
  create: isAdmin,
  update: isAdmin,
  delete: isAdmin,
}

// Agrupa as coleções no menu do painel.
export const f1Group = 'Dados da F1'

// Aviso mostrado no painel em todos os campos que o robô preenche.
export const syncedNote = 'Preenchido pelo robô de sincronização (API Jolpica). Mudanças à mão são sobrescritas.'
