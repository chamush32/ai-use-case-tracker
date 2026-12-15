// Shown when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing.
export default function NotConfigured() {
  return (
    <div className="mx-auto max-w-xl p-10">
      <h1 className="text-xl font-semibold text-red-700">Supabase is not configured</h1>
      <p className="mt-3 text-slate-700">
        Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in a{' '}
        <code>.env</code> file (local) or in the Netlify environment variables (production),
        then restart or redeploy.
      </p>
    </div>
  )
}
