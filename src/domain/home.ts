import type { Countdown, Poetry } from './product'

export const dateKey = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function chooseDailyPoetry(poetry: Poetry[], date: string, previousDate?: string, previousId?: string) {
  if (date === previousDate && previousId) return poetry.find((item) => item.id === previousId) ?? poetry[0]
  const available = poetry.filter((item) => !item.excludedFromRandom)
  if (!available.length) return poetry[0]
  const seed = [...date].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return available[seed % available.length]
}

export function sortCountdowns(countdowns: Countdown[]) {
  return [...countdowns].sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(a.targetAt).getTime() - new Date(b.targetAt).getTime())
}

export const daysUntil = (targetAt: string, now = new Date()) => Math.max(0, Math.ceil((new Date(targetAt).getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))

export function calculateCheckinStreak(dates: string[], today = dateKey()) {
  const available = new Set(dates)
  const cursor = new Date(`${today}T12:00:00`)
  let streak = 0
  while (available.has(dateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function monthCalendarDays(month: Date) {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstDay = new Date(year, monthIndex, 1).getDay()
  const totalDays = new Date(year, monthIndex + 1, 0).getDate()
  const days: Array<string | null> = Array.from({ length: firstDay }, () => null)
  for (let day = 1; day <= totalDays; day += 1) days.push(dateKey(new Date(year, monthIndex, day, 12)))
  while (days.length % 7 !== 0) days.push(null)
  return days
}
