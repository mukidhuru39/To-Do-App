/** A single task with completion, priority, due date, edit, and delete. */
import { useState } from 'react'
import { dueStatus, formatDueLabel } from '../lib/taskUtils.js'
import { IconCheck } from './Icons.jsx'
import './TaskCard.css'

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const status = dueStatus(task)

  return (
    <article className={`task-card${task.completed ? ' is-complete' : ''}${status === 'overdue' ? ' is-overdue' : ''}`}>
      <button
        type="button"
        className={task.completed ? 'check is-checked' : 'check'}
        aria-pressed={task.completed}
        aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
        onClick={() => onToggle(task.id)}
      >
        {task.completed && <IconCheck />}
      </button>

      <div className="task-body">
        <div className="task-top">
          <h3 className="task-title">{task.title}</h3>
          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        </div>

        {task.details && <p className="task-details">{task.details}</p>}

        <div className="task-meta">
          <p className={`due due-${status}`}>{formatDueLabel(task)}</p>

          {confirming ? (
            <div className="confirm" role="group" aria-label={`Delete ${task.title}`}>
              <span>Delete this task?</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(task.id)}>
                Delete
              </button>
            </div>
          ) : (
            <div className="task-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(task)}>
                Edit
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirming(true)}>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
