/** Dashboard summary: totals, completion, overdue work, and priority mix. */
import StatCard from './StatCard.jsx'
import TaskCard from './TaskCard.jsx'
import { filterTasks, plural } from '../lib/taskUtils.js'
import './Dashboard.css'

export default function Dashboard({ tasks, stats, onShowPending, onToggle, onEdit, onDelete, onCreate }) {
  const attention = filterTasks(tasks, { status: 'pending' }).slice(0, 4)

  return (
    <div className="dashboard">
      {stats.overdue > 0 && (
        <button type="button" className="alert" onClick={onShowPending}>
          {plural(stats.overdue, 'task')} overdue. Review pending work.
        </button>
      )}

      <section className="stat-grid" aria-label="Task statistics">
        <StatCard label="Total" value={stats.total} note="Tracked in this browser" />
        <StatCard
          label="Completed"
          value={stats.completed}
          note={stats.total ? `${stats.completionRate}% of all tasks` : 'Nothing finished yet'}
          tone="good"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          note={stats.overdue ? `${plural(stats.overdue, 'task')} overdue` : 'No overdue tasks'}
          tone={stats.overdue ? 'attention' : 'neutral'}
        />
      </section>

      <section className="panel progress-card" aria-label="Completion rate">
        <div className="progress-copy">
          <h2>Completion</h2>
          <p>{stats.total ? `${stats.completionRate}% of your tasks are done` : 'Add a task to start tracking progress.'}</p>
        </div>
        <div
          className="meter"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={stats.completionRate}
          aria-label="Completion rate"
        >
          <span style={{ width: `${stats.completionRate}%` }} />
        </div>
      </section>

      <div className="dash-grid">
        <section aria-labelledby="attention-heading">
          <div className="section-head">
            <div>
              <h2 id="attention-heading">Needs attention</h2>
              {stats.pending > attention.length && (
                <p className="muted">Showing {attention.length} of {plural(stats.pending, 'open task')}</p>
              )}
            </div>
            {stats.pending > 0 && (
              <button type="button" className="text-btn" onClick={onShowPending}>
                View pending
              </button>
            )}
          </div>

          {attention.length === 0 ? (
            <div className="empty">
              <h2>No open tasks</h2>
              <p>Everything pending is finished. Add a task when new work comes in.</p>
              <button type="button" className="btn btn-primary" onClick={onCreate}>
                New task
              </button>
            </div>
          ) : (
            <ul className="task-list">
              {attention.map((task) => (
                <li key={task.id}>
                  <TaskCard
                    task={task}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel" aria-labelledby="priority-heading">
          <h2 id="priority-heading">Open by priority</h2>
          {stats.pending === 0 ? (
            <p className="muted priority-empty">No open tasks to group.</p>
          ) : (
            <div className="priority-list">
              {[
                ['high', 'High'],
                ['medium', 'Medium'],
                ['low', 'Low'],
              ].map(([id, label]) => {
                const count = stats.openPriority[id]
                const width = Math.round((count / stats.pending) * 100)
                return (
                  <div className="priority-row" key={id}>
                    <div className="priority-meta">
                      <span>{label}</span>
                      <span>{count}</span>
                    </div>
                    <div className="bar" aria-hidden="true">
                      <span className={`bar-${id}`} style={{ width: `${width}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
