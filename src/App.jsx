/** Composes the sidebar, dashboard, task list, and task editor. */
import { useEffect, useMemo, useState } from 'react'
import Dashboard from './components/Dashboard.jsx'
import { IconMenu, IconPlus } from './components/Icons.jsx'
import Sidebar from './components/Sidebar.jsx'
import TaskBoard from './components/TaskBoard.jsx'
import TaskDialog from './components/TaskDialog.jsx'
import { useTasks } from './hooks/useTasks.js'
import { useTheme } from './hooks/useTheme.js'
import { filterTasks, formatLongDate, getStats } from './lib/taskUtils.js'
import './App.css'

const VIEWS = {
  dashboard: {
    title: 'Dashboard',
  },
  all: {
    title: 'All tasks',
    subtitle: 'Every task in this workspace',
  },
  pending: {
    title: 'Pending',
    subtitle: 'Tasks that are still open',
  },
  completed: {
    title: 'Completed',
    subtitle: 'Tasks you have finished',
  },
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const { tasks, persistError, addTask, updateTask, deleteTask, toggleTask } = useTasks()
  const [view, setView] = useState('dashboard')
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState('all')
  const [navOpen, setNavOpen] = useState(false)
  const [dialog, setDialog] = useState(null)

  const stats = useMemo(() => getStats(tasks), [tasks])
  const visibleTasks = useMemo(
    () =>
      filterTasks(tasks, {
        status: view === 'dashboard' ? 'all' : view,
        query,
        priority,
      }),
    [tasks, view, query, priority],
  )

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== 'Escape') return
      if (dialog) setDialog(null)
      else setNavOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dialog])

  useEffect(() => {
    document.body.classList.toggle('scroll-lock', Boolean(navOpen || dialog))
    return () => document.body.classList.remove('scroll-lock')
  }, [navOpen, dialog])

  useEffect(() => {
    const media = window.matchMedia('(min-width: 861px)')
    function closeOnDesktop() {
      if (media.matches) setNavOpen(false)
    }
    media.addEventListener('change', closeOnDesktop)
    return () => media.removeEventListener('change', closeOnDesktop)
  }, [])

  function navigate(nextView) {
    setView(nextView)
    setNavOpen(false)
  }

  function openCreate() {
    setDialog({ mode: 'create' })
  }

  function openEdit(task) {
    setDialog({ mode: 'edit', task })
  }

  function handleSubmit(input) {
    if (!dialog) return
    if (dialog.mode === 'edit') updateTask(dialog.task.id, input)
    else addTask(input)
    setDialog(null)
  }

  const page = VIEWS[view]
  const subtitle = view === 'dashboard' ? formatLongDate() : page.subtitle

  return (
    <div className={navOpen ? 'app nav-open' : 'app'}>
      <Sidebar
        view={view}
        counts={{
          all: stats.total,
          pending: stats.pending,
          completed: stats.completed,
        }}
        theme={theme}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
        onClose={() => setNavOpen(false)}
      />

      {navOpen && (
        <button type="button" className="scrim" aria-label="Close menu" onClick={() => setNavOpen(false)} />
      )}

      <main className="workspace">
        <div className="content">
          <header className="topbar">
            <div className="topbar-title">
              <button
                type="button"
                className="icon-btn menu-btn"
                aria-label="Open menu"
                onClick={() => setNavOpen(true)}
              >
                <IconMenu />
              </button>
              <div>
                <h1>{page.title}</h1>
                <p>{subtitle}</p>
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <IconPlus />
              New task
            </button>
          </header>

          {persistError && (
            <p className="banner" role="status">
              This browser blocked local storage, so tasks will last only for this visit.
            </p>
          )}

          {view === 'dashboard' ? (
            <Dashboard
              tasks={tasks}
              stats={stats}
              onShowPending={() => navigate('pending')}
              onToggle={toggleTask}
              onEdit={openEdit}
              onDelete={deleteTask}
              onCreate={openCreate}
            />
          ) : (
            <TaskBoard
              tasks={visibleTasks}
              hasAnyTasks={tasks.length > 0}
              status={view}
              query={query}
              priority={priority}
              onQueryChange={setQuery}
              onPriorityChange={setPriority}
              onToggle={toggleTask}
              onEdit={openEdit}
              onDelete={deleteTask}
              onCreate={openCreate}
            />
          )}
        </div>
      </main>

      {dialog && (
        <TaskDialog
          key={dialog.task?.id ?? 'create'}
          mode={dialog.mode}
          task={dialog.task}
          onClose={() => setDialog(null)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
