import type { Table } from 'dexie'
import { db, type TaoxiDatabase } from './db'

export type BackupPayload = { app: 'taoxi-journal'; version: 1; exportedAt: string; tables: Record<string, unknown[]> }
const tableNames = ['settings', 'poetry', 'checkins', 'countdowns', 'todos', 'recurringTasks', 'notes', 'attendance', 'images', 'records', 'trash'] as const

export async function exportBackup(database: TaoxiDatabase = db): Promise<BackupPayload> {
  const tables: Record<string, unknown[]> = {}
  for (const name of tableNames) tables[name] = await (database[name] as Table<unknown, string>).toArray()
  return { app: 'taoxi-journal', version: 1, exportedAt: new Date().toISOString(), tables }
}

export function serializeBackup(payload: BackupPayload) { return JSON.stringify(payload) }

export function parseBackup(raw: string): BackupPayload {
  const value: unknown = JSON.parse(raw)
  if (!value || typeof value !== 'object' || (value as BackupPayload).app !== 'taoxi-journal' || (value as BackupPayload).version !== 1) throw new Error('备份文件格式不受支持')
  return value as BackupPayload
}

export async function importBackup(payload: BackupPayload, mode: 'replace' | 'merge', database: TaoxiDatabase = db) {
  await database.transaction('rw', database.tables, async () => {
    if (mode === 'replace') for (const name of tableNames) await database[name].clear()
    for (const name of tableNames) {
      const records = payload.tables[name] ?? []
      if (records.length) await (database[name] as Table<unknown, string>).bulkPut(records)
    }
  })
}
