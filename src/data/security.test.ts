import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { exportBackup, importBackup, parseBackup, serializeBackup } from './backup'
import { TaoxiDatabase } from './db'
import { hashPin, PinGuard, requirePin, verifyPin } from './security'

describe('local security and backup', () => {
  it('hashes and verifies a 4 or 6 digit PIN without storing plaintext', async () => {
    const hash = await hashPin('1234')
    expect(hash).not.toContain('1234')
    expect(await verifyPin('1234', hash)).toBe(true)
    expect(await verifyPin('0000', hash)).toBe(false)
  })

  it('locks after inactivity and rate-limits repeated failures', async () => {
    const guard = new PinGuard(30, { locked: false, lastActivityAt: 0 })
    expect(guard.shouldLock(30 * 60 * 1000)).toBe(true)
    const hash = await hashPin('1234')
    const retryGuard = new PinGuard()
    for (let index = 0; index < 5; index++) await expect(requirePin('0000', hash, retryGuard, index)).rejects.toThrow()
    expect(retryGuard.canAttempt(5)).toBe(false)
    await expect(requirePin('1234', hash, retryGuard, 5)).rejects.toThrow('尝试次数过多')
  })

  it('exports, replaces, and merges local records', async () => {
    const database = new TaoxiDatabase(`test-${crypto.randomUUID()}`)
    await database.open()
    await database.todos.put({ id: 'todo-1', title: '保存生活', date: '2026-08-15', completed: false, remind: false, createdAt: 1, updatedAt: 1 })
    const backup = await exportBackup(database)
    const parsed = parseBackup(serializeBackup(backup))
    await database.todos.put({ id: 'todo-2', title: '临时记录', date: '2026-08-15', completed: false, remind: false, createdAt: 2, updatedAt: 2 })
    await importBackup(parsed, 'replace', database)
    expect(await database.todos.count()).toBe(1)
    await database.todos.put({ id: 'todo-3', title: '合并记录', date: '2026-08-15', completed: false, remind: false, createdAt: 3, updatedAt: 3 })
    await importBackup(parsed, 'merge', database)
    expect(await database.todos.count()).toBe(2)
    await database.delete()
  })
})
