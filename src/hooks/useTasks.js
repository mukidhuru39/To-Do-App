/** Loads tasks from localStorage and exposes add, edit, delete, and complete actions. */
import { useState } from 'react'
import { readStorage, writeStorage } from '../lib/storage.js'
import { createId, createSampleTasks, normalizeDueDate, sanitizeTask } from '../lib/taskUtils.js'

const TASKS_KEY = 'todo-app.tasks'

function loadInitialTasks() {
  const stored = readStorage(TASKS_KEY)
  if (!stored.found) {
    const samples = createSampleTasks()
    return { tasks: samples, persistError: !writeStorage(TASKS_KEY, samples) }
  }
  if (!Array.isArray(stored.value)) return { tasks: [], persistError: false }
  return {
    tasks: stored.value.map(sanitizeTask).filter(Boolean),
    persistError: false,
  }
}

function cleanInput(input) {
  return {
    title: input.title.trim().slice(0, 120),
    details: input.details.trim().slice(0, 400),
    dueDate: normalizeDueDate(input.dueDate),
    priority: input.priority === 'high' || input.priority === 'low' ? input.priority : 'medium',
  }
}

export function useTasks() {
  const [initial] = useState(loadInitialTasks)
  const [tasks, setTasks] = useState(initial.tasks)
  const [persistError, setPersistError] = useState(initial.persistError)

  function saveTasks(next) {
    setTasks(next)
    setPersistError(!writeStorage(TASKS_KEY, next))
  }

  function addTask(input) {
    const fields = cleanInput(input)
    if (!fields.title) return
    const now = Date.now()
    saveTasks([
      {
        id: createId(),
        ...fields,
        completed: false,
        createdAt: now,
        updatedAt: now,
      },
      ...tasks,
    ])
  }

  function updateTask(id, input) {
    const fields = cleanInput(input)
    if (!fields.title) return
    saveTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, ...fields, updatedAt: Date.now() } : task,
      ),
    )
  }

  function deleteTask(id) {
    saveTasks(tasks.filter((task) => task.id !== id))
  }

  function toggleTask(id) {
    saveTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: Date.now() }
          : task,
      ),
    )
  }

  return { tasks, persistError, addTask, updateTask, deleteTask, toggleTask }
}
