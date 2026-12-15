import { useState } from 'react'
import { STATUSES } from '../lib/constants'
import StatusBadge from './StatusBadge'
import { inputClass, primaryButton } from './ui'

// One use case in the manager review list, with status and comment editing.
export default function ReviewRow({ useCase, onSave }) {
  const [status, setStatus] = useState(useCase.status)
  const [comment, setComment] = useState(useCase.manager_comment ?? '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const changed = status !== useCase.status || comment !== (useCase.manager_comment ?? '')

  async function handleSave() {
    setSaving(true)
    setMessage('')
    const error = await onSave(useCase.id, { status, manager_comment: comment.trim() || null })
    setSaving(false)
    setMessage(error ? `Error: ${error}` : 'Saved ✓')
  }

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold">{useCase.title}</h2>
          <p className="mt-1 text-sm text-slate-600">
            by <span className="font-medium">{useCase.profiles?.full_name || 'Unknown'}</span>
            {' · '}{useCase.departments?.name ?? 'No department'}
            {' · '}{useCase.ai_tool}
            {' · '}{Number(useCase.hours_saved_per_week)} h/week
            {' · '}{new Date(useCase.created_at).toLocaleDateString()}
          </p>
          <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{useCase.problem}</p>
        </div>
        <StatusBadge status={useCase.status} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
        <label className="text-xs font-medium text-slate-600">
          Status
          <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-600">
          Manager comment
          <input className={inputClass} value={comment} maxLength={500}
            placeholder="Short feedback for the employee"
            onChange={(e) => setComment(e.target.value)} />
        </label>
        <button onClick={handleSave} disabled={!changed || saving} className={primaryButton}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
      {message && (
        <p className={`mt-2 text-sm ${message.startsWith('Error') ? 'text-red-700' : 'text-green-700'}`}>{message}</p>
      )}
    </li>
  )
}
