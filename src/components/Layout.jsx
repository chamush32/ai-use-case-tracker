import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Footer from './Footer'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
  }`

export default function Layout() {
  const { user, profile, isManager, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <span className="mr-4 text-lg font-semibold">🤖 AI Use-Case Tracker</span>
          {user && (
            <nav className="flex flex-wrap gap-1">
              <NavLink to="/my-use-cases" className={linkClass}>My use cases</NavLink>
              {isManager && <NavLink to="/review" className={linkClass}>Review</NavLink>}
              {isManager && <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>}
            </nav>
          )}
          {user && (
            <div className="ml-auto flex items-center gap-3 text-sm">
              <span className="text-slate-600">
                {profile?.full_name || user.email}
                {isManager && (
                  <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Manager
                  </span>
                )}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
