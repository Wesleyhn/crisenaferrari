// Cliente da API OpenF1: aqui só usamos a foto de cada piloto e a cor da equipe.
// Documentação: https://openf1.org

type OpenF1Driver = {
  name_acronym: string // "LEC"
  team_colour: string | null // "E8002D"
  headshot_url: string | null
}

// Pilotos da sessão mais recente, indexados pela sigla (LEC, HAM...), que é a mesma da Jolpica.
// Se a OpenF1 estiver fora do ar, devolve vazio: foto e cor são "enfeite", não podem
// derrubar a sincronização dos resultados.
export async function fetchDriverExtras() {
  try {
    const res = await fetch('https://api.openf1.org/v1/drivers?session_key=latest', { cache: 'no-store' })
    if (!res.ok) return new Map<string, OpenF1Driver>()
    const drivers = (await res.json()) as OpenF1Driver[]
    return new Map(drivers.map((d) => [d.name_acronym, d]))
  } catch {
    return new Map<string, OpenF1Driver>()
  }
}
