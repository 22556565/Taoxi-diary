import type { Attendance } from '../data/db'

export function minutesBetween(startAt?: string, endAt?: string) {
  if (!startAt || !endAt) return 0
  const start = new Date(startAt).getTime()
  const end = new Date(endAt).getTime()
  return end > start ? Math.round((end - start) / 60000) : 0
}

export function attendanceStats(items: Attendance[]) {
  const dates = new Set(items.map((item) => item.date))
  const workMinutes = items.reduce((sum, item) => sum + minutesBetween(item.startAt, item.endAt), 0)
  const overtimeMinutes = items.reduce((sum, item) => sum + item.overtimeMinutes, 0)
  return { days: dates.size, workMinutes, overtimeMinutes }
}
