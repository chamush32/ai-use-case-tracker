import { useNavigate } from 'react-router-dom'
import UseCaseForm from '../components/UseCaseForm'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function NewUseCase() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  async function handleCreate(values) {
    // status is not sent: the database default (and a trigger) make it 'Idea'.
    const { error } = await supabase.from('use_cases').insert({ ...values, user_id: user.id })
    if (error) return error.message
    navigate('/my-use-cases')
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">New use case</h1>
      <UseCaseForm
        initialValues={{ department_id: profile?.department_id ?? '' }}
        onSubmit={handleCreate}
        submitLabel="Create use case"
      />
    </div>
  )
}
