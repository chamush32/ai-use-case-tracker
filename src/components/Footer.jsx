import { GITHUB_REPO_URL } from '../lib/constants'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
      AI Use-Case Tracker ·{' '}
      <a
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noreferrer"
        className="font-medium text-indigo-600 hover:underline"
      >
        Source code on GitHub
      </a>
    </footer>
  )
}
