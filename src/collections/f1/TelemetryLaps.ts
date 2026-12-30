import type { CollectionConfig } from 'payload'
import { isAdmin } from '../../access'
import { f1Access, f1Group } from './shared'

// Tabela "telemetry_laps": a melhor volta de cada piloto na classificação, uma linha por piloto em cada GP.
// Preenchida por src/lib/telemetry/sync.ts com os dados da OpenF1.
export const TelemetryLaps: CollectionConfig = {
  slug: 'telemetry-laps',
  labels: { singular: 'Volta (telemetria)', plural: 'Voltas (telemetria)' },
  // As páginas leem pelo servidor. A API fica fechada: quem quiser os dados brutos deve ir à fonte, a OpenF1.
  access: { ...f1Access, read: isAdmin },
  admin: {
    group: f1Group,
    useAsTitle: 'apiId',
    defaultColumns: ['race', 'position', 'driver', 'lapTime', 'phase'],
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
    { name: 'position', label: 'Posição na classificação', type: 'number' },
    { name: 'phase', label: 'Parte da classificação', type: 'number', admin: { description: '1, 2 ou 3 (Q1, Q2 ou Q3).' } },
    // Tempos em milésimos de segundo, sempre inteiros: 82.004 em decimal traz erros de arredondamento.
    { name: 'lapTime', label: 'Tempo da volta (ms)', type: 'number', required: true },
    { name: 'sector1', label: 'Setor 1 (ms)', type: 'number', required: true },
    { name: 'sector2', label: 'Setor 2 (ms)', type: 'number', required: true },
    { name: 'sector3', label: 'Setor 3 (ms)', type: 'number', required: true },
    {
      name: 'trace',
      label: 'Medições ao longo da volta',
      type: 'json',
      required: true,
      admin: { description: 'Velocidade, acelerador e freio em pontos iguais da volta (ver src/lib/telemetry/trace.ts).' },
    },
  ],
}
