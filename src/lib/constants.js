// Keep these lists in sync with the check constraints in supabase/migrations.

export const AI_TOOLS = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']

export const STATUSES = ['Idea', 'Testing', 'In use', 'Rejected']

export const GITHUB_REPO_URL = 'https://github.com/chamush32/ai-use-case-tracker'

// Shown on the login page so the grader can test the manager role.
export const DEMO_MANAGER = {
  email: 'manager@aitracker.demo',
  password: 'DemoManager2026!',
}
