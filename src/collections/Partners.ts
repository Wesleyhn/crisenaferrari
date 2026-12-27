import type { CollectionConfig, FieldHook } from 'payload'
import { isAdmin, loggedIn } from '../access'
import { PARTNER_EDITIONS } from '../lib/avatars'
import { slugifyPtBr } from '../lib/slugify'
import { cleanXHandle, isXHandle } from '../lib/x-handle'

// Conta os resgates na hora de mostrar (não fica gravado). Só no painel: o site não precisa do número.
const countClaims =
  (newAccount: boolean): FieldHook =>
  async ({ req, data }) => {
    if (!req.user || !data?.id) return undefined
    const { totalDocs } = await req.payload.count({
      collection: 'partner-claims',
      where: { and: [{ partner: { equals: data.id } }, { newAccount: { equals: newAccount } }] },
      req,
    })
    return totalDocs
  }

// Parcerias com outros perfis: cada uma tem um link (/parceiro/…) que entrega um capacete exclusivo.
export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Parceiro', plural: 'Parceiros' },
  admin: {
    group: 'Comunidade',
    useAsTitle: 'name',
    defaultColumns: ['name', 'active', 'newFans', 'oldFans', 'endsAt', 'slug'],
    description: 'Cada parceiro tem um link que entrega um capacete. O link só funciona com "No ar" marcado e dentro do prazo.',
  },
  access: { read: loggedIn, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: {
    // Parceiro apagado: os registros de resgate vão junto. Quem ganhou o capacete continua com ele.
    beforeDelete: [
      async ({ req, id }) => {
        await req.payload.delete({ collection: 'partner-claims', where: { partner: { equals: id } }, req })
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Nome do perfil', type: 'text', required: true, maxLength: 50 },
    {
      name: 'slug',
      label: 'Endereço',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [({ value, data }) => slugifyPtBr(value || data?.name || '')] },
      admin: { description: 'Deixe vazio para usar o nome. O link fica crisenaferrari.com.br/parceiro/… Não mude depois de divulgar.' },
    },
    { name: 'helmet', label: 'Capacete', type: 'select', required: true, options: PARTNER_EDITIONS },
    {
      name: 'handle',
      label: '@ no X',
      type: 'text',
      admin: { description: 'Opcional. Pode colar o link do perfil.' },
      hooks: { beforeValidate: [({ value }) => (value ? cleanXHandle(value) : null)] },
      validate: (value: unknown) => !value || isXHandle(value) || 'Use o @ do perfil no X (até 15 letras, números ou _).',
    },
    {
      name: 'endsAt',
      label: 'Vale até',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'Depois disso o link avisa que acabou. Quem já ganhou continua com o capacete.' },
    },
    {
      name: 'active',
      label: 'No ar',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Desmarcado, a página do parceiro não existe para ninguém.' },
    },
    {
      name: 'newFans',
      label: 'Contas novas',
      type: 'number',
      virtual: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Pegaram o capacete até 1 dia depois de criar a conta.' },
      hooks: { afterRead: [countClaims(true)] },
    },
    {
      name: 'oldFans',
      label: 'Já tinham conta',
      type: 'number',
      virtual: true,
      admin: { position: 'sidebar', readOnly: true },
      hooks: { afterRead: [countClaims(false)] },
    },
  ],
}

// Quem resgatou em qual parceria. Só o site grava (src/lib/partners/claim.ts); o painel mostra a soma, em Parceiros.
export const PartnerClaims: CollectionConfig = {
  slug: 'partner-claims',
  labels: { singular: 'Resgate', plural: 'Resgates' },
  admin: { hidden: true },
  access: { read: isAdmin, create: () => false, update: () => false, delete: () => false },
  indexes: [{ fields: ['partner', 'fan'], unique: true }], // o banco garante: um por torcedor em cada parceria
  fields: [
    { name: 'partner', type: 'relationship', relationTo: 'partners', required: true, index: true },
    { name: 'fan', type: 'relationship', relationTo: 'fans', required: true, index: true },
    { name: 'newAccount', type: 'checkbox', defaultValue: false },
  ],
}
