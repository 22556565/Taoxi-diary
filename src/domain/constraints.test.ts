import { describe, expect, it } from 'vitest'
import { APP_NAME, APP_SUBTITLE, NAV_ITEMS, TODO_LIMIT } from './product'
import { allowedImageType, autoLockMs, canAddTodo, countDownDays, defaultCountdownReminders, isNetworkedModule, isValidPin, isReminderTime, isTrashExpired } from './validation'

describe('Taoxi product constraints', () => {
  it('defines the private journal identity and all navigation entries', () => {
    expect(APP_NAME).toBe('Taoxi日记')
    expect(APP_SUBTITLE).toBe('A Private Life Journal')
    expect(NAV_ITEMS).toHaveLength(11)
    expect(NAV_ITEMS.map((item) => item.id)).toContain('hotspots')
    expect(NAV_ITEMS.map((item) => item.id)).toContain('sleep')
  })

  it('enforces PIN, todo, image, reminder and lock rules', () => {
    expect(isValidPin('1234')).toBe(true)
    expect(isValidPin('123456')).toBe(true)
    expect(isValidPin('12345')).toBe(false)
    expect(canAddTodo(TODO_LIMIT - 1)).toBe(true)
    expect(canAddTodo(TODO_LIMIT)).toBe(false)
    expect(allowedImageType('image/jpeg')).toBe(true)
    expect(allowedImageType('image/webp')).toBe(false)
    expect(isReminderTime('18:00')).toBe(true)
    expect(isReminderTime('25:00')).toBe(false)
    expect(autoLockMs()).toBe(30 * 60 * 1000)
  })

  it('keeps network access limited to explicit opt-in modules', () => {
    expect(isNetworkedModule('hotspots')).toBe(true)
    expect(isNetworkedModule('deepseek')).toBe(true)
    expect(isNetworkedModule('todos')).toBe(false)
    expect(isNetworkedModule('body')).toBe(false)
  })

  it('provides deterministic countdown and retention behavior', () => {
    expect(defaultCountdownReminders).toEqual(['08:00', '12:00', '18:00'])
    const now = new Date('2026-08-15T00:00:00Z')
    expect(countDownDays('2026-08-18T00:00:00Z', now)).toBe(3)
    expect(isTrashExpired(now.getTime() - 24 * 60 * 60 * 1000, now.getTime())).toBe(true)
    expect(isTrashExpired(now.getTime() - 1000, now.getTime())).toBe(false)
  })
})
