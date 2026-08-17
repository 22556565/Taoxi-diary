import { describe, expect, it } from 'vitest'
import { attendanceStats, minutesBetween } from './attendance'
import type { Attendance } from '../data/db'

describe('attendance rules', () => {
  it('calculates work minutes and distinct attendance days', () => {
    expect(minutesBetween('2026-08-15T09:00:00', '2026-08-15T18:00:00')).toBe(540)
    const items: Attendance[] = [
      { id: '1', date: '2026-08-15', startAt: '2026-08-15T09:00:00', endAt: '2026-08-15T18:00:00', overtimeMinutes: 30, createdAt: 1, updatedAt: 1 },
      { id: '2', date: '2026-08-15', startAt: '2026-08-15T19:00:00', endAt: '2026-08-15T20:00:00', overtimeMinutes: 60, createdAt: 2, updatedAt: 2 },
      { id: '3', date: '2026-08-16', startAt: '2026-08-16T09:00:00', endAt: '2026-08-16T17:00:00', overtimeMinutes: 0, createdAt: 3, updatedAt: 3 },
    ]
    expect(attendanceStats(items)).toEqual({ days: 2, workMinutes: 1080, overtimeMinutes: 90 })
  })
})
