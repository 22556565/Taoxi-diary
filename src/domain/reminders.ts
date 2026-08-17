import { COUNTDOWN_REMINDER_TIMES } from './product'

export function countdownReminderSchedule(targetAt: string, reminders = [...COUNTDOWN_REMINDER_TIMES]) {
  const target = new Date(targetAt)
  target.setDate(target.getDate() - 1)
  return reminders.map((time) => {
    const [hours, minutes] = time.split(':').map(Number)
    const scheduled = new Date(target)
    scheduled.setHours(hours, minutes, 0, 0)
    return scheduled
  })
}

export function reminderCapability() {
  return { browserNotification: typeof Notification !== 'undefined', nativeAndroid: false, note: '浏览器完全关闭时不保证送达；未来安卓封装后接入系统通知。' }
}
