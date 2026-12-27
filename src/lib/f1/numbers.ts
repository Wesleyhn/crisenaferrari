// Números que mudam de uma temporada para a outra. A fonte (Jolpica) só troca quando o ano novo começa,
// então, enquanto ela ainda está na temporada `until`, vale o número daqui. Depois, volta a valer o da fonte.
// Lista de inscritos da FIA para 2027: o Norris devolve o 1 e volta ao 4; o Câmara troca o 51 pelo 50.
const NEXT_NUMBERS: Record<string, { until: number; number: number }> = {
  norris: { until: 2026, number: 4 },
  rafael_camara: { until: 2026, number: 50 },
}

export function carNumber(driverId: string, season: number, fromApi: number | null): number | null {
  const next = NEXT_NUMBERS[driverId]
  return next?.until === season ? next.number : fromApi
}
