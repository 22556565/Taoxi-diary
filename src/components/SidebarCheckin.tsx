import { useEffect, useMemo, useState } from 'react'
import { Icon } from './Icons'
import { db, nowMeta } from '../data/db'
import { calculateCheckinStreak, dateKey, monthCalendarDays } from '../domain/home'

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

export function SidebarCheckin() {
  const today = dateKey()
  const currentDate = new Date()
  const [viewMonth, setViewMonth] = useState(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))
  const [checkinDates, setCheckinDates] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const calendarDays = useMemo(() => monthCalendarDays(viewMonth), [viewMonth])
  const checkedIn = checkinDates.includes(today)
  const streak = calculateCheckinStreak(checkinDates, today)
  const monthTitle = `${viewMonth.getFullYear()}年${viewMonth.getMonth() + 1}月`

  const load = async () => {
    try {
      await db.open()
      const checkins = await db.checkins.toArray()
      setCheckinDates(Array.from(new Set(checkins.map((item) => item.date))))
      setMessage('')
    } catch (error) {
      setMessage(error instanceof Error ? `签到记录读取失败：${error.message}` : '签到记录读取失败')
    }
  }

  useEffect(() => { void load() }, [today])

  const checkIn = async () => {
    if (busy || checkedIn) return
    setBusy(true)
    setMessage('')
    try {
      await db.open()
      await db.checkins.put({ ...nowMeta(`checkin-${today}`), date: today })
      setCheckinDates((dates) => dates.includes(today) ? dates : [...dates, today])
    } catch (error) {
      setMessage(error instanceof Error ? `签到失败：${error.message}` : '签到失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  const moveMonth = (offset: number) => setViewMonth((month) => new Date(month.getFullYear(), month.getMonth() + offset, 1))

  return <section className="sidebar-checkin" aria-label="每日签到">
    <div className="checkin-topline"><p className="sidebar-date">{today}</p><span className="checkin-status" aria-live="polite">{checkedIn ? '已完成' : '未完成'}</span></div>
    <button className={`sidebar-checkin-button ${checkedIn ? 'done' : ''}`} type="button" disabled={checkedIn || busy} onClick={() => void checkIn()}><Icon name="check" size={16} /><span>{busy ? '正在签到…' : checkedIn ? '已经签到' : '打卡签到'}</span></button>
    <div className="checkin-calendar" aria-label={`${monthTitle}签到日历`}>
      <div className="calendar-header"><strong>{monthTitle}</strong><div className="calendar-nav"><button type="button" aria-label="上一个月" onClick={() => moveMonth(-1)}>‹</button><button type="button" aria-label="下一个月" onClick={() => moveMonth(1)}>›</button></div></div>
      <div className="calendar-grid calendar-weekdays">{weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
      <div className="calendar-grid">{calendarDays.map((day, index) => day ? <span className={`calendar-day ${checkinDates.includes(day) ? 'checked' : ''} ${day === today ? 'today' : ''}`} key={day} title={day}>{checkinDates.includes(day) ? <Icon name="check" size={12} /> : <span>{Number(day.slice(-2))}</span>}</span> : <span className="calendar-day blank" key={`blank-${index}`} />)}</div>
    </div>
    <p className="sidebar-streak"><strong>{streak}</strong><span>天连续坚持</span></p>
    <span className="sr-only" aria-live="polite">{checkedIn ? '已经签到，日历已标记' : message}</span>
    {message && <p className="sidebar-checkin-error" role="alert">{message}</p>}
  </section>
}
