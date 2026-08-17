export type WeightPoint = { date: string; weight: number }

export function weightTrend(points: WeightPoint[]) { return [...points].sort((a, b) => a.date.localeCompare(b.date)) }

export function sleepMinutes(startAt: string, endAt: string) {
  const start = new Date(startAt).getTime()
  let end = new Date(endAt).getTime()
  if (end <= start) end += 24 * 60 * 60 * 1000
  return Math.round((end - start) / 60000)
}

export function streakDays(dates: string[]) {
  const sorted = [...new Set(dates)].sort().reverse()
  if (!sorted.length) return 0
  let streak = 1
  for (let index = 1; index < sorted.length; index++) {
    const previous = new Date(sorted[index - 1]).getTime()
    const current = new Date(sorted[index]).getTime()
    if (previous - current !== 24 * 60 * 60 * 1000) break
    streak++
  }
  return streak
}
