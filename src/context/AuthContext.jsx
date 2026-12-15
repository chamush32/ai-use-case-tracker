import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

// Keeps track of who is logged in (the Supabase session) and their profile row
// (full_name, role, department). Any component can read it with useAuth().
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessionLoaded, setSessionLoaded] = useState(false)
  // Remember which user the loaded profile belongs to, so we know when it is stale.
  const [loadedProfile, setLoadedProfile] = useState({ userId: null, profile: null })

  // 1. Load the current session and listen for login / logout.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionLoaded(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setSessionLoaded(true)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // 2. Whenever the logged-in user changes, load their profile.
  const userId = session?.user?.id
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('profiles')
      .select('id, full_name, role, department_id, departments(name)')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error('Could not load profile', error)
        setLoadedProfile({ userId, profile: data ?? null })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const profileReady = !userId || loadedProfile.userId === userId
  const profile = userId && profileReady ? loadedProfile.profile : null
  const loading = !sessionLoaded || !profileReady

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    isManager: profile?.role === 'manager',
    loading,
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
