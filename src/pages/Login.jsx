import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthCard from '../components/AuthCard'
import { errorBox, inputClass, labelClass, primaryButton } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { DEMO_MANAGER } from '../lib/constants'
import { supabase } from '../lib/supabase'

export default function Login() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/my-use-cases" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate(location.state?.from || '/my-use-cases', { replace: true })
  }

  function fillDemoManager() {
    setEmail(DEMO_MANAGER.email)
    setPassword(DEMO_MANAGER.password)
  }

  return (
    <AuthCard title="Log in">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className={labelClass}>
          Email
          <input type="email" required autoComplete="email" className={inputClass}
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={labelClass}>
          Password
          <input type="password" required autoComplete="current-password" className={inputClass}
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className={errorBox}>{error}</p>}
        <button type="submit" disabled={submitting} className={`${primaryButton} w-full`}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        No account yet?{' '}
        <Link to="/signup" className="font-medium text-indigo-600 hover:underline">Sign up</Link>
      </p>

      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
        <p className="font-semibold text-amber-900">Demo manager account</p>
        <p className="mt-1 text-amber-900">
          Email: <code className="font-mono">{DEMO_MANAGER.email}</code>
          <br />
          Password: <code className="font-mono">{DEMO_MANAGER.password}</code>
        </p>
        <button type="button" onClick={fillDemoManager}
          className="mt-2 text-xs font-medium text-amber-900 underline">
          Fill in the demo manager
        </button>
      </div>
    </AuthCard>
  )
}
