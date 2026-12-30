// Nomes das curvas, por circuito. `at` é o lugar na volta, de 0 a 1, conferido com os pontos mais lentos
// das classificações de 2026. Só entram nomes de que temos certeza: circuito sem lista fica sem nomes no gráfico.
export type Corner = { at: number; name: string }

const list = (...corners: [number, string][]): Corner[] => corners.map(([at, name]) => ({ at, name }))

const CORNERS: Record<string, Corner[]> = {
  'Albert Park Grand Prix Circuit': list([0.068, 'Curva 1'], [0.208, 'Curva 3']),
  'Autódromo Hermanos Rodríguez': list([0.284, 'Curva 1'], [0.492, 'Curva 4'], [0.892, 'Estádio']),
  'Autódromo José Carlos Pace': list([0.088, 'S do Senna'], [0.332, 'Descida do Lago'], [0.486, 'Ferradura'], [0.644, 'Bico de Pato'], [0.76, 'Junção']),
  'Autodromo Nazionale di Monza': list([0.164, 'Rettifilo'], [0.368, 'Roggia'], [0.44, 'Lesmo 1'], [0.496, 'Lesmo 2'], [0.684, 'Ascari'], [0.893, 'Parabolica']),
  'Baku City Circuit': list([0.048, 'Curva 1'], [0.42, 'Castelo']),
  'Circuit de Barcelona-Catalunya': list([0.18, 'Curva 1'], [0.372, 'Repsol'], [0.456, 'Seat'], [0.622, 'Campsa'], [0.752, 'La Caixa']),
  'Circuit de Monaco': list([0.06, 'Ste. Dévote'], [0.268, 'Cassino'], [0.376, 'Grampo'], [0.632, 'Chicane'], [0.712, 'Tabac'], [0.872, 'Rascasse']),
  'Circuit de Spa-Francorchamps': list([0.056, 'La Source'], [0.172, 'Eau Rouge'], [0.348, 'Les Combes'], [0.436, 'Bruxelles'], [0.648, 'Fagnes'], [0.904, 'Blanchimont'], [0.972, 'Bus Stop']),
  'Circuit Gilles Villeneuve': list([0.074, 'S do Senna'], [0.616, 'Grampo'], [0.894, 'Muro dos Campeões']),
  'Circuit of the Americas': list([0.12, 'Curva 1'], [0.468, 'Curva 11'], [0.684, 'Curva 12']),
  'Circuit Park Zandvoort': list([0.084, 'Tarzan'], [0.196, 'Hugenholtz'], [0.4, 'Scheivlak'], [0.744, 'Hans Ernst']),
  Hungaroring: list([0.144, 'Curva 1'], [0.264, 'Curva 2'], [0.932, 'Curva 14']),
  'Las Vegas Strip Street Circuit': list([0.836, 'Fim da Strip']),
  'Lusail International Circuit': list([0.144, 'Curva 1']),
  'Miami International Autodrome': list([0.076, 'Curva 1'], [0.908, 'Curva 17']),
  'Red Bull Ring': list([0.108, 'Curva 1'], [0.324, 'Curva 3'], [0.512, 'Curva 4']),
  'Sepang International Circuit': list([0.12, 'Curva 1'], [0.568, 'Curva 9'], [0.928, 'Curva 15']),
  'Shanghai International Circuit': list([0.164, 'Curva 1'], [0.292, 'Curva 6'], [0.88, 'Curva 14']),
  'Silverstone Circuit': list([0.166, 'Village'], [0.344, 'Brooklands'], [0.372, 'Luffield'], [0.536, 'Copse'], [0.684, 'Becketts'], [0.86, 'Stowe'], [0.94, 'Vale']),
  'Suzuka Circuit': list([0.236, 'Esses'], [0.424, 'Degner'], [0.504, 'Grampo'], [0.688, 'Spoon'], [0.932, 'Chicane']),
  'Yas Marina Circuit': list([0.076, 'Curva 1'], [0.276, 'Curva 5'], [0.504, 'Curva 6'], [0.708, 'Curva 9']),
}

export const cornersOf = (circuit?: string | null): Corner[] => (circuit && CORNERS[circuit]) || []
