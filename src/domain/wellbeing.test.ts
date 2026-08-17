import { describe, expect, it } from 'vitest'
import { sleepMinutes, streakDays, weightTrend } from './wellbeing'

describe('wellbeing rules', () => {
  it('sorts weight records and computes overnight sleep', () => {
    expect(weightTrend([{ date: '2026-08-16', weight: 60 }, { date: '2026-08-15', weight: 61 }]).map((item) => item.date)).toEqual(['2026-08-15', '2026-08-16'])
    expect(sleepMinutes('2026-08-15T23:00:00', '2026-08-16T07:00:00')).toBe(480)
  })

  it('counts consecutive habit days', () => {
    expect(streakDays(['2026-08-15', '2026-08-14', '2026-08-13'])).toBe(3)
    expect(streakDays(['2026-08-15', '2026-08-13'])).toBe(1)
  })
})
