import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import UseCaseForm from '../components/UseCaseForm'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function EditUseCase() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [useCase, setUseCase] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('use_cases')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else if (!data) setError('Use case not found.')
        else setUseCase(data)
      })
  }, [id, user.id])

  async function handleSave(values) {
    const { error } = await supabase.from('use_cases').update(values).eq('id', id)
    if (error) return error.message
    navigate('/my-use-cases')
  }

  if (error) return <p className="text-red-700">{error}</p>
  if (!useCase) return <p className="text-slate-500">Loading…</p>

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-2xl font-semibold">Edit use case</h1>
        <StatusBadge status={useCase.status} />
      </div>
      <UseCaseForm initialValues={useCase} onSubmit={handleSave} submitLabel="Save changes" />
    </div>
  )
}
