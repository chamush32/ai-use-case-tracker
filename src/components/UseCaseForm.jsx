import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDepartments } from '../hooks/useDepartments'
import { AI_TOOLS } from '../lib/constants'
import { errorBox, inputClass, labelClass, primaryButton, secondaryButton } from './ui'

// Used by both "New use case" and "Edit use case".
// Status and manager_comment are not in this form on purpose: only managers change them.
export default function UseCaseForm({ initialValues, onSubmit, submitLabel }) {
  const { departments, error: departmentsError } = useDepartments()
  const [values, setValues] = useState({
    title: '',
    problem: '',
    ai_tool: AI_TOOLS[0],
    department_id: '',
    hours_saved_per_week: 0,
    ...initialValues,
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field) {
    return (event) => setValues({ ...values, [field]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const hours = Number(values.hours_saved_per_week)
    if (!values.title.trim() || !values.problem.trim()) {
      setError('Title and problem are required.')
      return
    }
    if (Number.isNaN(hours) || hours < 0) {
      setError('Hours saved per week must be 0 or more.')
      return
    }
    setSubmitting(true)
    const message = await onSubmit({
      title: values.title.trim(),
      problem: values.problem.trim(),
      ai_tool: values.ai_tool,
      department_id: values.department_id || null,
      hours_saved_per_week: hours,
    })
    setSubmitting(false)
    if (message) setError(message)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <label className={labelClass}>
        Title *
        <input required className={inputClass} value={values.title} onChange={update('title')}
          placeholder="e.g. Draft follow-up emails after sales calls" />
      </label>
      <label className={labelClass}>
        Problem it solves *
        <textarea required rows={4} className={inputClass} value={values.problem} onChange={update('problem')}
          placeholder="What was slow, boring or hard before AI?" />
      </label>
      <div className="grid gap-5 sm:grid-cols-3">
        <label className={labelClass}>
          AI tool used
          <select className={inputClass} value={values.ai_tool} onChange={update('ai_tool')}>
            {AI_TOOLS.map((tool) => <option key={tool}>{tool}</option>)}
          </select>
        </label>
        <label className={labelClass}>
          Department
          <select required className={inputClass} value={values.department_id ?? ''} onChange={update('department_id')}>
            <option value="" disabled>Choose…</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className={labelClass}>
          Hours saved per week
          <input type="number" min="0" step="0.5" required className={inputClass}
            value={values.hours_saved_per_week} onChange={update('hours_saved_per_week')} />
        </label>
      </div>
      {departmentsError && <p className={errorBox}>Could not load departments: {departmentsError}</p>}
      {error && <p className={errorBox}>{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={submitting} className={primaryButton}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
        <Link to="/my-use-cases" className={secondaryButton}>Cancel</Link>
      </div>
    </form>
  )
}
