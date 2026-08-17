import { describe, expect, it } from 'vitest'
import { countdownReminderSchedule, reminderCapability } from './reminders'

describe('notification schedule', () => {
  it('schedules countdown reminders on the day before at three default times', () => {
    const schedule = countdownReminderSchedule('2026-08-20T14:30:00')
    expect(schedule.map((item) => `${item.getFullYear()}-${String(item.getMonth() + 1).padStart(2, '0')}-${String(item.getDate()).padStart(2, '0')}T${String(item.getHours()).padStart(2, '0')}:${String(item.getMinutes()).padStart(2, '0')}`)).toEqual(['2026-08-19T08:00', '2026-08-19T12:00', '2026-08-19T18:00'])
  })
  it('documents browser and future Android delivery capability', () => {
    expect(reminderCapability().nativeAndroid).toBe(false)
    expect(reminderCapability().note).toContain('浏览器')
  })
})
