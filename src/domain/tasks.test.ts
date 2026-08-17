import { describe, expect, it } from 'vitest'
import { createTodoDraft, recurringMatches, removeExpiredTrash, trashFromTodo, todaysTodos } from './tasks'
import type { RecurringTask, TrashRecord } from '../data/db'
import type { Todo } from './product'

const baseTodo = (id: string, date: string): Todo => ({ id, title: id, date, completed: false, remind: false, createdAt: 1, updatedAt: 1 })
const baseTask = (frequency: RecurringTask['frequency']): RecurringTask => ({ id: frequency, title: frequency, frequency, weekdays: [1], monthDay: 15, startDate: '2026-01-01', enabled: true, remind: true, createdAt: 1, updatedAt: 1 })

describe('task domain rules', () => {
  it('keeps today separate and caps new tasks at twenty', () => {
    const current = Array.from({ length: 20 }, (_, index) => baseTodo(String(index), '2026-08-15'))
    expect(todaysTodos([...current, baseTodo('old', '2026-08-14')], '2026-08-15')).toHaveLength(20)
    expect(() => createTodoDraft('第 21 条', '2026-08-15', 'manual', current)).toThrow('20')
    expect(createTodoDraft('新任务', '2026-08-15', 'manual', []).title).toBe('新任务')
  })

  it('moves deleted tasks to expiring trash', () => {
    const item = trashFromTodo(baseTodo('task-1', '2026-08-15'), 1000)
    expect(removeExpiredTrash([item], 1000 + 24 * 60 * 60 * 1000)).toHaveLength(0)
    expect(removeExpiredTrash([item], 1001)).toHaveLength(1)
  })

  it('matches daily, selected weekdays and selected month dates', () => {
    expect(recurringMatches(baseTask('daily'), new Date('2026-08-15T00:00:00'))).toBe(true)
    expect(recurringMatches(baseTask('weekly'), new Date('2026-08-17T00:00:00'))).toBe(true)
    expect(recurringMatches(baseTask('weekly'), new Date('2026-08-16T00:00:00'))).toBe(false)
    expect(recurringMatches(baseTask('monthly'), new Date('2026-08-15T00:00:00'))).toBe(true)
  })
})
