// Quais perfis parceiros mostrar para um torcedor. Função pura: roda no servidor (home) e no
// navegador (Minha conta, onde a lista muda junto com o piloto escolhido).

type Page = { name: string; handle: string; note?: string | null }
type Pages = Page[] | null | undefined
export type DriverPages = { lastName: string; xPages?: Pages; team?: number | { name: string; xPages?: Pages } | null }

// about: o piloto ou a equipe de que o perfil fala.
export type Partner = { name: string; handle: string; note: string | null; about: string }

// Ordem: perfis do piloto principal, da equipe dele e depois os dos outros pilotos que a pessoa acompanha.
// O mesmo perfil pode estar em dois pilotos: aparece uma vez só.
export function partnersFor(drivers: DriverPages[], max: number): Partner[] {
  const seen = new Set<string>()
  return drivers
    .flatMap((d) => {
      const team = d.team && typeof d.team === 'object' ? d.team : null
      return [
        ...(d.xPages ?? []).map((page) => ({ page, about: d.lastName })),
        ...(team ? (team.xPages ?? []).map((page) => ({ page, about: team.name })) : []),
      ]
    })
    .filter(({ page }) => {
      const key = page.handle.toLowerCase() // no X, maiúscula e minúscula são o mesmo perfil
      return !seen.has(key) && Boolean(seen.add(key))
    })
    .slice(0, max)
    .map(({ page, about }) => ({ name: page.name, handle: page.handle, note: page.note ?? null, about }))
}
