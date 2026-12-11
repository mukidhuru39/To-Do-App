/** Search, priority filter, and the list of tasks for the selected status. */
import { PRIORITIES, plural } from '../lib/taskUtils.js'
import { IconPlus, IconSearch } from './Icons.jsx'
import TaskCard from './TaskCard.jsx'
import './TaskBoard.css'

const PRIORITY_FILTERS = [{ id: 'all', label: 'Any' }, ...PRIORITIES]

function emptyMessage(hasAnyTasks, query, priority, status) {
  if (!hasAnyTasks) {
    return {
      title: 'No tasks yet',
      body: 'Add a task with a due date and a priority to fill this list.',
    }
  }
  if (query.trim()) {
    return {
      title: 'No matching tasks',
      body: 'Try another word, or clear the search to see this list again.',
    }
  }
  if (priority !== 'all') {
    return {
      title: 'Nothing at this priority',
      body: 'Choose another priority, or add a task with this one.',
    }
  }
  if (status === 'completed') {
    return {
      title: 'No completed tasks',
      body: 'Mark a task complete and it will be kept here.',
    }
  }
  if (status === 'pending') {
    return {
      title: 'You are all caught up',
      body: 'There are no open tasks in this workspace.',
    }
  }
  return {
    title: 'No tasks to show',
    body: 'Add a task when you are ready.',
  }
}

export default function TaskBoard({
  tasks,
  hasAnyTasks,
  status,
  query,
  priority,
  onQueryChange,
  onPriorityChange,
  onToggle,
  onEdit,
  onDelete,
  onCreate,
}) {
  const empty = emptyMessage(hasAnyTasks, query, priority, status)

  return (
    <section className="task-board" aria-label="Task list">
      <div className="toolbar">
        <label className="search">
          <span className="sr-only">Search tasks</span>
          <IconSearch />
          <input
            type="search"
            value={query}
            placeholder="Search tasks"
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </label>
        {query && (
          <button type="button" className="btn btn-ghost" onClick={() => onQueryChange('')}>
            Clear
          </button>
        )}
      </div>

      <div className="filter-row">
        <div className="chips" role="group" aria-label="Filter by priority">
          {PRIORITY_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={priority === item.id}
              onClick={() => onPriorityChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="result-count" aria-live="polite">
          {plural(tasks.length, 'task')}
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="empty">
          <h2>{empty.title}</h2>
          <p>{empty.body}</p>
          <button type="button" className="btn btn-primary" onClick={onCreate}>
            <IconPlus />
            New task
          </button>
        </div>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
