import Link from 'next/link'
import { formatPoints, positionLabel, statusPt } from '@/lib/f1/format'
import { asDriver, asTeam } from '@/lib/f1/queries'
import type { Result } from '@/payload-types'
import TeamStripe from './TeamStripe'

// Tabela de resultado de uma corrida ou sprint (página do GP).
export default function ResultsTable({ results, caption }: { results: Result[]; caption: string }) {
  // Voltas do vencedor: quem completou menos voltas mas terminou leva volta(s).
  const totalLaps = Math.max(...results.map((r) => r.laps ?? 0))

  // Tempo para quem terminou na mesma volta; "+N volta(s)" para retardatários
  // (a API manda um tempo que não serve para comparar); situação para os demais.
  const timeOrStatus = (result: Result) => {
    const lapsDown = totalLaps - (result.laps ?? 0)
    if (result.status === 'Lapped' && lapsDown > 0) return `+${lapsDown} ${lapsDown === 1 ? 'volta' : 'voltas'}`
    return result.time ?? statusPt(result.status)
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-b3">
      <table className="w-full font-sans text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-b2 text-left text-xs tracking-widest text-c5 uppercase">
          <tr>
            <th scope="col" className="px-4 py-3">Pos</th>
            <th scope="col" className="px-4 py-3">Piloto</th>
            <th scope="col" className="px-4 py-3 max-md:hidden">Equipe</th>
            <th scope="col" className="px-4 py-3 text-right max-sm:hidden">Largou</th>
            <th scope="col" className="px-4 py-3 text-right max-sm:hidden">Tempo / situação</th>
            <th scope="col" className="px-4 py-3 text-right">Pts</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => {
            const driver = asDriver(result.driver)
            const team = asTeam(result.team)
            const isFerrari = team?.slug === 'ferrari'
            return (
              <tr key={result.id} className={`border-t border-b3 ${isFerrari ? 'bg-P1/10' : ''}`}>
                <td className="px-4 py-3 font-mono text-c1">{positionLabel(result.positionText)}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-3">
                    <TeamStripe color={team?.color} />
                    {driver ? (
                      <Link href={`/pilotos/${driver.slug}`} className="font-medium text-c1 hover:text-P4">
                        {driver.fullName}
                      </Link>
                    ) : (
                      '—'
                    )}
                    {result.fastestLapRank === 1 && (
                      <span title="Volta mais rápida" className="rounded bg-[#a020f0] px-1.5 py-0.5 font-mono text-[10px] text-c1">
                        VMR
                      </span>
                    )}
                  </span>
                </td>
                <td className="px-4 py-3 text-c5 max-md:hidden">{team?.name}</td>
                <td className="px-4 py-3 text-right font-mono text-c5 max-sm:hidden">{result.grid || 'Box'}</td>
                <td className="px-4 py-3 text-right font-mono text-c5 max-sm:hidden">
                  {timeOrStatus(result)}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-c1">{formatPoints(result.points)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
