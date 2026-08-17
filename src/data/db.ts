import Dexie, { type Table } from 'dexie'
import type { AppSettings, Countdown, Poetry, RecordMeta, Todo } from '../domain/product'

export type Checkin = RecordMeta & { date: string; note?: string }
export type Note = RecordMeta & { title: string; content: string; sourceUrl?: string; platform?: string; imageIds: string[]; tags: string[] }
export type RecurringTask = RecordMeta & { title: string; frequency: 'daily' | 'weekly' | 'monthly'; weekdays: number[]; monthDay?: number; startDate: string; endDate?: string; remind: boolean; remindAt?: string; enabled: boolean }
export type Attendance = RecordMeta & { date: string; startAt?: string; endAt?: string; workplace?: string; shift?: string; overtimeMinutes: number; note?: string; recurringTaskId?: string }
export type ImageRecord = RecordMeta & { name: string; type: 'image/jpeg' | 'image/png'; size: number; blob: Blob }
export type GenericRecord = RecordMeta & { kind: string; payload: Record<string, unknown> }
export type TrashRecord = RecordMeta & { originalTable: string; originalId: string; payload: unknown; deletedAt: number }

export class TaoxiDatabase extends Dexie {
  settings!: Table<AppSettings, string>
  poetry!: Table<Poetry, string>
  checkins!: Table<Checkin, string>
  countdowns!: Table<Countdown, string>
  todos!: Table<Todo, string>
  recurringTasks!: Table<RecurringTask, string>
  notes!: Table<Note, string>
  attendance!: Table<Attendance, string>
  images!: Table<ImageRecord, string>
  records!: Table<GenericRecord, string>
  trash!: Table<TrashRecord, string>

  constructor(name = 'taoxi-journal') {
    super(name)
    this.version(1).stores({
      settings: 'id, updatedAt', poetry: 'id, updatedAt, favorite, excludedFromRandom', checkins: 'id, date, updatedAt',
      countdowns: 'id, targetAt, pinned, updatedAt', todos: 'id, date, completed, updatedAt', recurringTasks: 'id, enabled, startDate, endDate',
      notes: 'id, updatedAt, *tags', attendance: 'id, date, updatedAt', images: 'id, updatedAt', records: 'id, kind, updatedAt', trash: 'id, deletedAt, originalTable',
    })
  }
}

export const db = new TaoxiDatabase()

export const nowMeta = (id: string, now = Date.now()): RecordMeta => ({ id, createdAt: now, updatedAt: now })

export async function resetDatabase(database: TaoxiDatabase = db) {
  await database.transaction('rw', database.tables, async () => {
    for (const table of database.tables) await table.clear()
  })
}
