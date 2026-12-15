import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Wrap a page in <ProtectedRoute> to require login.
// Add managerOnly to also require the manager role.
// This only controls what the UI shows. The real protection is RLS in the database.
export default function ProtectedRoute({ children, managerOnly = false }) {
  const { user, isManager, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="p-8 text-center text-slate-500">Loading…</p>
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (managerOnly && !isManager) {
    return <Navigate to="/my-use-cases" replace />
  }
  return children
}
