import Footer from './Footer'

// Centered card used by the login and sign-up pages.
export default function AuthCard({ title, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="mb-1 text-sm font-medium text-indigo-600">🤖 AI Use-Case Tracker</p>
          <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}
