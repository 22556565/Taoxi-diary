import { AUTO_LOCK_MINUTES, COUNTDOWN_REMINDER_TIMES, NETWORKED_MODULES, TODO_LIMIT, TRASH_RETENTION_MS } from './product'

export const isValidPin = (pin: string) => /^(\d{4}|\d{6})$/.test(pin)

export const canAddTodo = (existingCount: number) => existingCount < TODO_LIMIT

export const isTrashExpired = (deletedAt: number, now = Date.now()) => now - deletedAt >= TRASH_RETENTION_MS

export const isReminderTime = (value: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)

export const defaultCountdownReminders = [...COUNTDOWN_REMINDER_TIMES]

export const isNetworkedModule = (moduleId: string) => NETWORKED_MODULES.includes(moduleId as (typeof NETWORKED_MODULES)[number])

export const autoLockMs = (minutes = AUTO_LOCK_MINUTES) => minutes * 60 * 1000

export const allowedImageType = (type: string) => type === 'image/jpeg' || type === 'image/png'

export const countDownDays = (targetAt: string, now = new Date()) => {
  const diff = new Date(targetAt).getTime() - now.getTime()
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)))
}
