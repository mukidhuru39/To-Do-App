/** Sidebar navigation for the dashboard and task status filters. */
import { IconCheckCircle, IconClock, IconClose, IconDashboard, IconList, IconMoon, IconSun } from './Icons.jsx'
import './Sidebar.css'

const GROUPS = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: IconDashboard }],
  },
  {
    label: 'Tasks',
    items: [
      { id: 'all', label: 'All tasks', icon: IconList },
      { id: 'pending', label: 'Pending', icon: IconClock },
      { id: 'completed', label: 'Completed', icon: IconCheckCircle },
    ],
  },
]

export default function Sidebar({ view, counts, theme, onNavigate, onToggleTheme, onClose }) {
  const dark = theme === 'dark'

  return (
    <aside className="sidebar">
      <div className="brand-row">
        <div className="brand">
          <span className="brand-mark">
            <IconCheckCircle />
          </span>
          <span>
            <strong>Tasks</strong>
            <small>Saved in this browser</small>
          </span>
        </div>
        <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
          <IconClose />
        </button>
      </div>

      {GROUPS.map((group) => (
        <div className="nav-group" key={group.label}>
          <p className="nav-label">{group.label}</p>
          <nav className="nav-list" aria-label={group.label}>
            {group.items.map((item) => {
              const Icon = item.icon
              const count = counts[item.id]
              return (
                <button
                  key={item.id}
                  type="button"
                  className={view === item.id ? 'nav-link active' : 'nav-link'}
                  aria-current={view === item.id ? 'page' : undefined}
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon />
                  <span>{item.label}</span>
                  {typeof count === 'number' && <span className="nav-count">{count}</span>}
                </button>
              )
            })}
          </nav>
        </div>
      ))}

      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-pressed={dark}
      >
        {dark ? <IconMoon /> : <IconSun />}
        <span>{dark ? 'Dark mode' : 'Light mode'}</span>
      </button>
    </aside>
  )
}
