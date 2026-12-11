/** Modal form for creating a task or editing its title, date, and priority. */
import { useId, useState } from 'react'
import { PRIORITIES } from '../lib/taskUtils.js'
import './TaskDialog.css'

export default function TaskDialog({ mode, task, onClose, onSubmit }) {
  const titleId = useId()
  const errorId = useId()
  const [title, setTitle] = useState(task?.title ?? '')
  const [details, setDetails] = useState(task?.details ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [priority, setPriority] = useState(task?.priority ?? 'medium')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Enter a task title.')
      return
    }
    onSubmit({
      title,
      details,
      dueDate,
      priority,
    })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          <div className="dialog-head">
            <div>
              <h2 id={titleId}>{mode === 'edit' ? 'Edit task' : 'New task'}</h2>
              <p>Saved on this device. Nothing is sent to a server.</p>
            </div>
          </div>

          <label className="field">
            <span>Title</span>
            <input
              autoFocus
              type="text"
              value={title}
              maxLength={120}
              placeholder="What needs to be done?"
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setTitle(event.target.value)
                if (error) setError('')
              }}
            />
          </label>
          {error && (
            <p className="field-error" id={errorId}>
              {error}
            </p>
          )}

          <label className="field">
            <span>Details</span>
            <textarea
              value={details}
              maxLength={400}
              placeholder="Add a short note (optional)"
              onChange={(event) => setDetails(event.target.value)}
            />
          </label>

          <div className="field">
            <span id="due-label">Due date</span>
            <div className="date-row">
              <input
                type="date"
                aria-labelledby="due-label"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
              {dueDate && (
                <button type="button" className="btn btn-ghost" onClick={() => setDueDate('')}>
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="field">
            <span id="priority-label">Priority</span>
            <div className="segments" role="group" aria-labelledby="priority-label">
              {PRIORITIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-priority={item.id}
                  aria-pressed={priority === item.id}
                  onClick={() => setPriority(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="dialog-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {mode === 'edit' ? 'Save changes' : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
