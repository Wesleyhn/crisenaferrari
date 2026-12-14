import type { CollectionConfig } from 'payload'
import { isAdmin, loggedIn } from '../access'

// Perfil dos torcedores que criam conta no site.
// O login (Google ou link mágico) fica no Supabase Auth; aqui guardamos só o perfil,
// ligado ao usuário do Supabase pelo authId. Pela LGPD, guardamos o mínimo:
// nada de e-mail, foto ou telefone (o e-mail fica só no Supabase Auth).
//
// Ninguém de fora lê ou grava esta coleção pela API (/api/fans): só o painel dos ADMs.
// As páginas /conta usam a Local API no servidor, que ignora estas regras.
export const Fans: CollectionConfig = {
  slug: 'fans',
  labels: { singular: 'Torcedor', plural: 'Torcedores' },
  admin: {
    group: 'Comunidade',
    useAsTitle: 'displayName',
    defaultColumns: ['displayName', 'favoriteDriver', 'newsletter', 'blocked', 'createdAt'],
    description: 'Contas criadas no site. Para apagar a conta de alguém (pedido LGPD), use a página /conta do próprio torcedor ou peça ao admin.',
  },
  access: {
    read: loggedIn, // ADMs e editores (para moderar)
    create: () => false, // só o site cria, no primeiro login
    update: isAdmin, // ex.: bloquear alguém
    delete: isAdmin,
  },
  fields: [
    {
      name: 'authId',
      label: 'ID no Supabase Auth',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'displayName',
      label: 'Nome de exibição',
      type: 'text',
      required: true,
      maxLength: 30,
    },
    {
      name: 'favoriteDriver',
      label: 'Piloto favorito',
      type: 'relationship',
      relationTo: 'drivers',
    },
    {
      name: 'blocked',
      label: 'Bloqueado',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Torcedor bloqueado não consegue editar o perfil (e, na Fase 5, não comenta nem participa do bolão).',
      },
    },
    {
      name: 'newsletter',
      label: 'Recebe a newsletter',
      type: 'checkbox',
      defaultValue: false, // LGPD: só recebe quem ativar (opt-in), nunca marcado de fábrica
      admin: { position: 'sidebar', readOnly: true, description: 'Só o próprio torcedor liga ou desliga, em /conta.' },
    },
    {
      name: 'newsletterConsentAt',
      label: 'Ativou a newsletter em',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'termsAcceptedAt',
      label: 'Aceitou a política de privacidade em',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
}
