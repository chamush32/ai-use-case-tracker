// A breakdown table with a simple bar per row. rows = [{ label, value }]
export default function StatTable({ title, rows, valueLabel, format = String }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-slate-500">
            <th className="pb-2 font-medium">Name</th>
            <th className="pb-2 text-right font-medium">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-slate-100">
              <td className="py-2 pr-3">
                <div>{row.label}</div>
                <div className="mt-1 h-1.5 rounded bg-slate-100">
                  <div className="h-1.5 rounded bg-indigo-500" style={{ width: `${(row.value / max) * 100}%` }} />
                </div>
              </td>
              <td className="py-2 text-right font-medium tabular-nums">{format(row.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
