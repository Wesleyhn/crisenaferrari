import type { CollectionConfig } from 'payload'
import { isAdmin } from '../../access'
import { f1Access, f1Group } from './shared'

// Tabela "race_paces": a corrida de cada piloto, uma linha por piloto em cada GP, com todas as voltas dentro.
// Preenchida por src/lib/telemetry/sync-pace.ts com os dados da OpenF1.
export const RacePaces: CollectionConfig = {
  slug: 'race-paces',
  labels: { singular: 'Ritmo de corrida', plural: 'Ritmos de corrida' },
  // Fechada, como a telemetria: quem quiser os dados brutos deve ir à fonte, a OpenF1.
  access: { ...f1Access, read: isAdmin },
  admin: {
    group: f1Group,
    useAsTitle: 'apiId',
    defaultColumns: ['race', 'position', 'driver', 'status', 'bestLap'],
    description: 'Preenchido pelo robô de telemetria (OpenF1, uso não comercial). Mudanças à mão podem ser sobrescritas.',
  },
  defaultSort: 'position',
  fields: [
    {
      name: 'apiId',
      label: 'ID',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Temporada-etapa-sigla do piloto, ex.: 2026-15-LEC.' },
    },
    { name: 'race', label: 'GP', type: 'relationship', relationTo: 'races', required: true, index: true },
    { name: 'driver', label: 'Piloto', type: 'relationship', relationTo: 'drivers', required: true, index: true },
    { name: 'teamName', label: 'Equipe no dia', type: 'text' },
    { name: 'position', label: 'Posição de chegada', type: 'number' },
    { name: 'status', label: 'Situação', type: 'text', admin: { description: 'dnf (abandonou), dsq (desclassificado) ou vazio (terminou).' } },
    {
      name: 'laps',
      label: 'Voltas',
      type: 'json',
      required: true,
      admin: { description: 'Tempo, pneu, boxes e safety car de cada volta (ver src/lib/telemetry/pace.ts).' },
    },
    { name: 'bestLap', label: 'Volta mais rápida (ms)', type: 'number' },
    { name: 'bestLapNumber', label: 'Número da volta mais rápida', type: 'number' },
    { name: 'trace', label: 'Medições da volta mais rápida', type: 'json', admin: { description: 'No mesmo formato da telemetria da classificação.' } },
  ],
}
