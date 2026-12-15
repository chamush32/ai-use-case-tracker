import { useEffect, useMemo, useState } from 'react'
import StatCard from '../components/StatCard'
import StatTable from '../components/StatTable'
import { errorBox } from '../components/ui'
import { useDepartments } from '../hooks/useDepartments'
import {
  countByStatus,
  formatHours,
  hoursByDepartment,
  inUse,
  toolUsage,
  totalHoursSaved,
} from '../lib/dashboardStats'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const { departments } = useDepartments()
  const [useCases, setUseCases] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // Managers can read every use case (RLS), so this returns the whole company.
    supabase
      .from('use_cases')
      .select('id, status, ai_tool, department_id, hours_saved_per_week')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setUseCases(data)
      })
  }, [])

  const stats = useMemo(() => {
    if (!useCases) return null
    return {
      totalHours: totalHoursSaved(useCases),
      totalUseCases: useCases.length,
      inUseCount: inUse(useCases).length,
      byStatus: countByStatus(useCases),
      byDepartment: hoursByDepartment(useCases, departments),
      byTool: toolUsage(useCases),
    }
  }, [useCases, departments])

  if (error) return <p className={errorBox}>{error}</p>
  if (!stats) return <p className="text-slate-500">Loading…</p>

  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-1 text-slate-600">How much time AI saves the company every week.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard title="Hours saved / week (In use)" value={formatHours(stats.totalHours)}
          hint="Only use cases with status In use" />
        <StatCard title="Use cases in use" value={stats.inUseCount} />
        <StatCard title="Total use cases" value={stats.totalUseCases} hint="All statuses" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.byStatus.map((row) => (
          <StatCard key={row.label} title={`Status: ${row.label}`} value={row.value} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <StatTable title="Hours saved / week by department (In use)" rows={stats.byDepartment}
          valueLabel="Hours / week" format={formatHours} />
        <StatTable title="Most used AI tools" rows={stats.byTool} valueLabel="Use cases" />
      </div>
    </div>
  )
}
