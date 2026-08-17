import { describe, expect, it } from 'vitest'
import { calculateCheckinStreak, chooseDailyPoetry, dateKey, daysUntil, sortCountdowns } from './home'
import type { Countdown, Poetry } from './product'

const poetry: Poetry[] = [
  { id: 'a', content: '甲', author: '作者甲', source: '出处甲', excludedFromRandom: false, favorite: false, createdAt: 1, updatedAt: 1 },
  { id: 'b', content: '乙', author: '作者乙', source: '出处乙', excludedFromRandom: true, favorite: false, createdAt: 1, updatedAt: 1 },
]

describe('home domain rules', () => {
  it('formats a stable local date key and keeps the same poetry for a day', () => {
    const date = new Date(2026, 7, 15, 9)
    expect(dateKey(date)).toBe('2026-08-15')
    const selected = chooseDailyPoetry(poetry, '2026-08-15')
    expect(selected?.id).toBe('a')
    expect(chooseDailyPoetry(poetry, '2026-08-15', '2026-08-15', selected?.id)?.id).toBe('a')
  })

  it('sorts pinned countdowns before upcoming dates and counts remaining days', () => {
    const items = (['later', 'soon', 'pinned'] as const).map((id, index): Countdown => ({ id, name: id, type: '计划', targetAt: `2026-08-${20 - index}T09:00:00`, pinned: id === 'pinned', reminders: [], createdAt: index, updatedAt: index }))
    expect(sortCountdowns(items).map((item) => item.id)).toEqual(['pinned', 'soon', 'later'])
    expect(daysUntil('2026-08-18T00:00:00Z', new Date('2026-08-15T00:00:00Z'))).toBe(3)
  })

  it('calculates the current consecutive check-in streak', () => {
    expect(calculateCheckinStreak(['2026-08-13', '2026-08-14', '2026-08-15'], '2026-08-15')).toBe(3)
    expect(calculateCheckinStreak(['2026-08-13', '2026-08-15'], '2026-08-15')).toBe(1)
    expect(calculateCheckinStreak([], '2026-08-15')).toBe(0)
  })
})
