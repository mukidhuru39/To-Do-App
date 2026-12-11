/** Task shape, date formatting, filtering, sorting, and dashboard stats. */

export const PRIORITIES = [
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' },
]

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO() {
  return toISODate(new Date())
}

function shiftISO(days) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function normalizeDueDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
}

export function sanitizeTask(value) {
  if (!value || typeof value !== 'object') return null
  if (typeof value.id !== 'string' || typeof value.title !== 'string') return null

  const title = value.title.trim().slice(0, 120)
  if (!title) return null

  const priority = PRIORITY_RANK[value.priority] == null ? 'medium' : value.priority

  return {
    id: value.id,
    title,
    details: typeof value.details === 'string' ? value.details.trim().slice(0, 400) : '',
    dueDate: normalizeDueDate(value.dueDate),
    priority,
    completed: Boolean(value.completed),
    createdAt: Number.isFinite(value.createdAt) ? value.createdAt : Date.now(),
    updatedAt: Number.isFinite(value.updatedAt) ? value.updatedAt : Date.now(),
  }
}

export function createSampleTasks() {
  const now = Date.now()
  const hour = 1000 * 60 * 60

  return [
    {
      id: 'sample-status-report',
      title: 'Draft the quarterly status report',
      details: 'Summarize milestones, risks, and the next steps for the team review.',
      dueDate: shiftISO(2),
      priority: 'high',
      completed: false,
      createdAt: now - hour * 30,
      updatedAt: now - hour * 30,
    },
    {
      id: 'sample-invoice',
      title: 'Send the revised invoice',
      details: 'Include the updated timeline and the approved expenses.',
      dueDate: shiftISO(-1),
      priority: 'high',
      completed: false,
      createdAt: now - hour * 50,
      updatedAt: now - hour * 20,
    },
    {
      id: 'sample-handoff',
      title: 'Review the design handoff',
      details: 'Check spacing, empty states, and the mobile navigation.',
      dueDate: shiftISO(0),
      priority: 'medium',
      completed: false,
      createdAt: now - hour * 12,
      updatedAt: now - hour * 8,
    },
    {
      id: 'sample-onboarding',
      title: 'Update the onboarding checklist',
      details: 'Add the local setup notes for new teammates.',
      dueDate: shiftISO(6),
      priority: 'low',
      completed: false,
      createdAt: now - hour * 70,
      updatedAt: now - hour * 40,
    },
    {
      id: 'sample-retro',
      title: 'Schedule the sprint retro',
      details: 'Book a room and send the agenda.',
      dueDate: shiftISO(-3),
      priority: 'medium',
      completed: true,
      createdAt: now - hour * 90,
      updatedAt: now - hour * 5,
    },
    {
      id: 'sample-notes',
      title: 'Organize the shared notes',
      details: 'Archive outdated pages and keep the current decisions.',
      dueDate: '',
      priority: 'low',
      completed: true,
      createdAt: now - hour * 100,
      updatedAt: now - hour * 48,
    },
  ]
}

export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function formatDueDate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const sameYear = year === new Date().getFullYear()
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}

export function dueStatus(task) {
  if (!task.dueDate) return 'none'
  if (task.completed) return 'done'
  const today = todayISO()
  if (task.dueDate < today) return 'overdue'
  if (task.dueDate === today) return 'today'
  return 'scheduled'
}

export function formatDueLabel(task) {
  if (!task.dueDate) return 'No due date'
  const date = formatDueDate(task.dueDate)
  const status = dueStatus(task)
  if (status === 'overdue') return `Overdue · ${date}`
  if (status === 'today') return `Today · ${date}`
  return `Due ${date}`
}

export function priorityLabel(priority) {
  return PRIORITIES.find((item) => item.id === priority)?.label ?? 'Medium'
}

function compareTasks(a, b) {
  if (a.completed !== b.completed) return a.completed ? 1 : -1

  const aDue = a.dueDate || '9999-99-99'
  const bDue = b.dueDate || '9999-99-99'
  if (aDue !== bDue) return aDue < bDue ? -1 : 1

  const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  if (byPriority !== 0) return byPriority

  return b.createdAt - a.createdAt
}

export function filterTasks(tasks, { status = 'all', query = '', priority = 'all' } = {}) {
  const needle = query.trim().toLowerCase()

  const filtered = tasks.filter((task) => {
    if (status === 'pending' && task.completed) return false
    if (status === 'completed' && !task.completed) return false
    if (priority !== 'all' && task.priority !== priority) return false
    if (!needle) return true
    return (
      task.title.toLowerCase().includes(needle) ||
      task.details.toLowerCase().includes(needle)
    )
  })

  if (status === 'completed') {
    return filtered.sort((a, b) => b.updatedAt - a.updatedAt)
  }

  return filtered.sort(compareTasks)
}

export function getStats(tasks) {
  const total = tasks.length
  let completed = 0
  let overdue = 0
  const openPriority = { high: 0, medium: 0, low: 0 }
  const today = todayISO()

  for (const task of tasks) {
    if (task.completed) {
      completed += 1
      continue
    }
    openPriority[task.priority] += 1
    if (task.dueDate && task.dueDate < today) overdue += 1
  }

  const pending = total - completed
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100)

  return { total, completed, pending, overdue, completionRate, openPriority }
}

export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}
