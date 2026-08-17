import { canAddTodo, isTrashExpired } from './validation'
import type { RecurringTask, TrashRecord } from '../data/db'
import type { Todo } from './product'

export function todaysTodos(todos: Todo[], today: string) { return todos.filter((todo) => todo.date === today) }

export function createTodoDraft(title: string, today: string, source: Todo['source'] = 'manual', current: Todo[] = []) {
  if (!title.trim()) throw new Error('待办内容不能为空')
  if (!canAddTodo(todaysTodos(current, today).length)) throw new Error('今天最多保留 20 条待办')
  const id = crypto.randomUUID()
  return { id, title: title.trim(), date: today, completed: false, remind: false, source, createdAt: Date.now(), updatedAt: Date.now() } satisfies Todo
}

export function trashFromTodo(todo: Todo, now = Date.now()): TrashRecord { return { id: `trash-${todo.id}`, originalTable: 'todos', originalId: todo.id, payload: todo, deletedAt: now, createdAt: now, updatedAt: now } }

export function removeExpiredTrash(items: TrashRecord[], now = Date.now()) { return items.filter((item) => !isTrashExpired(item.deletedAt, now)) }

export function recurringMatches(task: RecurringTask, date: Date) {
  const day = date.toISOString().slice(0, 10)
  if (!task.enabled || day < task.startDate || (task.endDate && day > task.endDate)) return false
  if (task.frequency === 'daily') return true
  if (task.frequency === 'weekly') return task.weekdays.includes(date.getDay())
  return task.monthDay === date.getDate()
}

export function recurringTodoId(taskId: string, day: string) { return `recurring-${taskId}-${day}` }
