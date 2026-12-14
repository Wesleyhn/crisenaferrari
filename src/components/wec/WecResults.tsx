import { type ResultRow, asCar, entrantName, isFerrariRow } from '@/lib/wec/queries'

type Props = { label: string; rows: ResultRow[] }

// Tabela do resultado de uma classe. Linhas da Ferrari ganham destaque vermelho e a tripulação.
export default function WecResults({ label, rows }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-b3">
      <table className="w-full font-sans text-sm">
        <caption className="bg-b3 px-4 py-2 text-left font-display text-xl font-semibold text-c1">{label}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Posição</th>
            <th scope="col">Carro</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const car = asCar(row.car)
            const ferrari = isFerrariRow(row)
            return (
              <tr key={row.id ?? i} className={`border-t border-b3 ${ferrari ? 'bg-P1/10' : 'bg-b2'}`}>
                <td className="w-14 px-4 py-3 text-center font-mono text-c1">{row.position ? `P${row.position}` : 'Ab.'}</td>
                <td className="py-3 pr-4">
                  <span className={`block ${ferrari ? 'font-medium text-c1' : 'text-c1'}`}>
                    {entrantName(row)}
                    {car && <span className="ml-2 text-c5">{car.model}</span>}
                  </span>
                  {car?.drivers && car.drivers.length > 0 && (
                    <span className="block text-xs text-c5">{car.drivers.map((d) => d.name).join(' · ')}</span>
                  )}
                  {row.note && <span className="block text-xs text-c5">{row.note}</span>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
