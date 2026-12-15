import { useAuth } from '../context/AuthContext'

// Placeholder until feature/use-case-form.
export default function MyUseCases() {
  const { profile } = useAuth()
  return (
    <div>
      <h1 className="text-2xl font-semibold">My use cases</h1>
      <p className="mt-2 text-slate-600">Welcome, {profile?.full_name}. Your use cases will appear here.</p>
    </div>
  )
}
