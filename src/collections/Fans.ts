import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, loggedIn } from '../access'
import { EDITIONS, WEC_CAR_NUMBERS, avatarOptions } from '../lib/avatars'
import { lostAvatar } from '../lib/collection'
import { removeAllFrom } from '../lib/comments/save'
import { MAX_OTHER_DRIVERS } from '../lib/fan-limits'
import { leaveAllLeagues } from '../lib/leagues/db'
import { cleanNickname, nicknameProblem } from '../lib/nickname'

// Perfil dos torcedores que criam conta no site.
// O login (Google ou e-mail e senha) fica no Supabase Auth; aqui guardamos só o perfil,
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
    useAsTitle: 'handle',
    defaultColumns: ['handle', 'founderNumber', 'favoriteDriver', 'wecCar', 'newsletter', 'blocked', 'createdAt'],
    description: 'Contas criadas no site. Para apagar a conta de alguém (pedido LGPD), use a página /conta do próprio torcedor ou peça ao admin.',
  },
  access: {
    read: loggedIn, // ADMs e editores (para moderar)
    create: () => false, // só o site cria, no primeiro login
    update: isAdmin, // ex.: bloquear alguém
    delete: isAdmin,
  },
  hooks: {
    // A equipe tirou a liberação de um capacete que a pessoa estava usando: ele sai na hora.
    // `data` pode trazer só os campos que mudaram; o resto vem do registro atual.
    beforeChange: [
      ({ data, originalDoc }) => {
        const fan = { ...originalDoc, ...data }
        return lostAvatar(fan.avatar, fan.helmets ?? []) ? { ...data, avatar: null } : data
      },
    ],
    // Conta apagada (pelo torcedor em /conta ou por um ADM): os palpites, os comentários, as reações, os votos e os resgates de parceria vão junto (LGPD).
    // Das ligas a pessoa sai; a que ela cuidava passa para outro membro.
    // `req` faz todas as exclusões na mesma transação: ou apaga tudo, ou nada.
    beforeDelete: [
      async ({ req, id }) => {
        await req.payload.delete({ collection: 'predictions', where: { fan: { equals: id } }, req })
        await req.payload.delete({ collection: 'partner-claims', where: { fan: { equals: id } }, req })
        await req.payload.delete({ collection: 'poll-votes', where: { fan: { equals: id } }, req })
        await req.payload.delete({ collection: 'reactions', where: { fan: { equals: id } }, req })
        await leaveAllLeagues(req.payload, Number(id), req)
        await removeAllFrom(req.payload, Number(id), req)
      },
    ],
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
      label: 'Nome e sobrenome',
      type: 'text',
      required: true,
      maxLength: 60,
      // Só a própria pessoa vê, em /conta. Nem o painel mostra: a equipe identifica pelo nickname.
      // (a Local API, usada pelo site no servidor, ignora esta regra)
      access: { read: () => false, update: () => false },
    },
    {
      name: 'handle',
      label: 'Nickname',
      type: 'text',
      unique: true, // o banco garante: dois torcedores nunca têm o mesmo
      hooks: { beforeValidate: [({ value }) => (value === undefined ? undefined : cleanNickname(value) || null)] },
      validate: (value: unknown) => (value ? (nicknameProblem(String(value)) ?? true) : true),
      admin: {
        description:
          'O nome público: aparece no bolão e no endereço crisenaferrari.com.br/torcedor/… Se for ofensivo, apague: a pessoa terá de escolher outro.',
      },
    },
    {
      name: 'favoriteDriver',
      label: 'Piloto principal',
      type: 'relationship',
      relationTo: 'drivers',
      admin: { description: 'O que aparece em destaque no card da home.' },
    },
    {
      name: 'favoriteTeam',
      label: 'Equipe principal',
      type: 'relationship',
      relationTo: 'teams',
      admin: { description: 'A torcida da pessoa no duelo do bolão. Vazio = a equipe do piloto principal.' },
    },
    {
      name: 'driverChangedAt',
      label: 'Usou a troca de piloto em',
      type: 'date', // só a troca que conta: depois dos palpites do 1º GP da temporada
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Cada torcedor tem uma troca de piloto principal por temporada. Para devolver a troca a alguém, apague esta data.',
      },
    },
    {
      name: 'otherDrivers',
      label: 'Outros pilotos que acompanha',
      type: 'relationship',
      relationTo: 'drivers',
      hasMany: true,
      maxRows: MAX_OTHER_DRIVERS, // além do principal
    },
    {
      name: 'wecCar',
      label: 'Carro no WEC',
      type: 'select',
      options: WEC_CAR_NUMBERS.map((n) => ({ label: `#${n}`, value: n })),
    },
    {
      type: 'row',
      fields: [
        { name: 'avatar', label: 'Avatar', type: 'select', options: avatarOptions, admin: { width: '50%' } },
        { name: 'fanSince', label: 'Acompanha a F1 desde', type: 'number', min: 1950, max: 2100, admin: { width: '50%' } },
      ],
    },
    {
      name: 'helmets',
      label: 'Capacetes liberados',
      type: 'select',
      hasMany: true,
      options: EDITIONS,
      admin: {
        description: 'Edições especiais dadas à mão ou pelo link de um parceiro. Se você tirar uma delas de quem está usando, ele volta ao capacete padrão. Quem ganha pelo bolão não aparece aqui: o site confere os palpites sozinho.',
      },
    },
    {
      name: 'blocked',
      label: 'Bloqueado',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Torcedor bloqueado não consegue editar o perfil nem participa do bolão, e os comentários dele somem do site.',
      },
    },
    {
      name: 'subscriberUntil',
      label: 'Assinante até',
      type: 'date', // a regra fica em lib/subscriber.ts
      access: { update: isAdminField },
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Até esta data, a pessoa pode criar ligas no bolão. Vazio = não é assinante. As ligas que ela já criou continuam depois do prazo.',
      },
    },
    {
      name: 'founderNumber',
      label: 'Prima Ora nº',
      type: 'number',
      unique: true, // o banco garante: cada número tem um dono só
      index: true,
      access: { update: () => false },
      admin: { position: 'sidebar', readOnly: true, description: 'Selo dos 100 primeiros. O site dá o número sozinho, pela ordem de chegada.' },
    },
    {
      name: 'founderPublicAt',
      label: 'Aparece em Prima Ora desde',
      type: 'date', // vazio = não aparece. A data registra a autorização (LGPD)
      admin: { position: 'sidebar', readOnly: true, description: 'Só o próprio torcedor liga ou desliga, em /conta.' },
    },
    {
      name: 'publicProfileAt',
      label: 'Perfil público desde',
      type: 'date', // vazio = privado. A data também registra quando a pessoa autorizou (LGPD)
      admin: { position: 'sidebar', readOnly: true, description: 'Só o próprio torcedor liga ou desliga, em /conta.' },
    },
    {
      name: 'newsletter',
      label: 'Recebe a newsletter',
      type: 'checkbox',
      defaultValue: false, // LGPD: só recebe quem ativar (opt-in), nunca marcado de fábrica
      admin: { position: 'sidebar', readOnly: true, description: 'Só o próprio torcedor liga ou desliga, em /conta.' },
    },
    {
      name: 'newsletterTopic',
      label: 'Newsletter: assuntos',
      type: 'select',
      defaultValue: 'all',
      options: [
        { label: 'F1 e WEC', value: 'all' },
        { label: 'Só F1', value: 'f1' },
        { label: 'Só WEC', value: 'wec' },
      ],
      admin: { position: 'sidebar', readOnly: true },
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
