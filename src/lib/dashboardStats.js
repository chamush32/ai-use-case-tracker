// Pure functions that turn use-case rows into dashboard numbers.
// See .claude/skills/new-dashboard-card/SKILL.md for the conventions.
import { AI_TOOLS, STATUSES } from './constants'

export const inUse = (useCases) => useCases.filter((uc) => uc.status === 'In use')

export const sumHours = (useCases) =>
  useCases.reduce((total, uc) => total + Number(uc.hours_saved_per_week || 0), 0)

export const formatHours = (hours) =>
  Number.isInteger(hours) ? String(hours) : hours.toFixed(1)

// Total hours saved per week, counting only use cases with status In use.
export function totalHoursSaved(useCases) {
  return sumHours(inUse(useCases))
}

// Number of use cases per status (all statuses, in the fixed order).
export function countByStatus(useCases) {
  return STATUSES.map((status) => ({
    label: status,
    value: useCases.filter((uc) => uc.status === status).length,
  }))
}

// Hours saved per week by department, In use only, biggest first.
export function hoursByDepartment(useCases, departments) {
  const rows = inUse(useCases)
  return departments
    .map((d) => ({ label: d.name, value: sumHours(rows.filter((uc) => uc.department_id === d.id)) }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
}

// Most used AI tools: number of use cases per tool (all statuses), most used first.
export function toolUsage(useCases) {
  return AI_TOOLS.map((tool) => ({
    label: tool,
    value: useCases.filter((uc) => uc.ai_tool === tool).length,
  })).sort((a, b) => b.value - a.value)
}
