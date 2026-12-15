import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import { errorBox, primaryButton } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function MyUseCases() {
  const { user } = useAuth()
  const [useCases, setUseCases] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    // RLS already limits employees to their own rows. The user_id filter also keeps
    // this page personal for managers, who are allowed to read everything.
    const { data, error } = await supabase
      .from('use_cases')
      .select('id, title, ai_tool, hours_saved_per_week, status, manager_comment, created_at, departments(name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setUseCases(data)
  }, [user.id])

  useEffect(() => {
    // Fetching data is a valid reason to set state from an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  async function handleDelete(useCase) {
    if (!window.confirm(`Delete "${useCase.title}"?`)) return
    const { error } = await supabase.from('use_cases').delete().eq('id', useCase.id)
    if (error) setError(error.message)
    else load()
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">My use cases</h1>
        <Link to="/use-cases/new" className={primaryButton}>+ New use case</Link>
      </div>

      {error && <p className={`${errorBox} mb-4`}>{error}</p>}
      {useCases === null && !error && <p className="text-slate-500">Loading…</p>}
      {useCases?.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          You have not logged any use cases yet. Click “New use case” to add your first one.
        </p>
      )}

      <ul className="space-y-3">
        {useCases?.map((uc) => (
          <li key={uc.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{uc.title}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {uc.ai_tool} · {Number(uc.hours_saved_per_week)} h/week saved
                  {uc.departments?.name && ` · ${uc.departments.name}`}
                </p>
              </div>
              <StatusBadge status={uc.status} />
            </div>
            {uc.manager_comment && (
              <p className="mt-3 rounded-md bg-indigo-50 px-3 py-2 text-sm text-indigo-900">
                <span className="font-medium">Manager comment:</span> {uc.manager_comment}
              </p>
            )}
            <div className="mt-3 flex gap-4 text-sm">
              <Link to={`/use-cases/${uc.id}/edit`} className="font-medium text-indigo-600 hover:underline">Edit</Link>
              <button onClick={() => handleDelete(uc)} className="font-medium text-red-600 hover:underline">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
