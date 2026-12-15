import { useCallback, useEffect, useState } from 'react'
import ReviewRow from '../components/ReviewRow'
import { errorBox, inputClass } from '../components/ui'
import { useDepartments } from '../hooks/useDepartments'
import { STATUSES } from '../lib/constants'
import { supabase } from '../lib/supabase'

export default function Review() {
  const { departments } = useDepartments()
  const [statusFilter, setStatusFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [useCases, setUseCases] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    // profiles(full_name) follows the user_id foreign key to get the author's name.
    let query = supabase
      .from('use_cases')
      .select('*, profiles(full_name), departments(name)')
      .order('created_at', { ascending: false })
    if (statusFilter) query = query.eq('status', statusFilter)
    if (departmentFilter) query = query.eq('department_id', departmentFilter)
    const { data, error } = await query
    if (error) setError(error.message)
    else {
      setError('')
      setUseCases(data)
    }
  }, [statusFilter, departmentFilter])

  useEffect(() => {
    // Fetching data is a valid reason to set state from an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  async function handleSave(id, changes) {
    const { error } = await supabase.from('use_cases').update(changes).eq('id', id)
    if (error) return error.message
    await load()
    return null
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Review use cases</h1>
      <p className="mt-1 text-slate-600">All use cases from all employees. Change the status and leave a comment.</p>

      <div className="mt-6 flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <label className="text-sm font-medium text-slate-700">
          Status
          <select className={inputClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Department
          <select className={inputClass} value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        {useCases && (
          <p className="self-end pb-2 text-sm text-slate-500">{useCases.length} use case(s)</p>
        )}
      </div>

      {error && <p className={`${errorBox} mt-4`}>{error}</p>}
      {useCases === null && !error && <p className="mt-4 text-slate-500">Loading…</p>}
      {useCases?.length === 0 && <p className="mt-4 text-slate-500">No use cases match these filters.</p>}

      <ul className="mt-4 space-y-3">
        {useCases?.map((uc) => (
          <ReviewRow key={uc.id} useCase={uc} onSave={handleSave} />
        ))}
      </ul>
    </div>
  )
}
