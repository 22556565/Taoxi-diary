import { DEFAULT_POETRY, type AppSettings } from '../domain/product'
import { db, nowMeta } from './db'

export const SETTINGS_ID = 'app-settings'

export function defaultSettings(now = Date.now()): AppSettings {
  return {
    ...nowMeta(SETTINGS_ID, now),
    language: 'zh',
    theme: 'wechat',
    darkMode: false,
    welcomeMessage: '欢迎回来，今天也好好生活。',
    lockMinutes: 30,
    profileName: 'Taoxi',
  }
}

export async function ensureAppData() {
  const settings = await db.settings.get(SETTINGS_ID)
  const nextSettings = settings ?? defaultSettings()
  if (!settings) await db.settings.put(nextSettings)
  if ((await db.poetry.count()) === 0) {
    const poetry = DEFAULT_POETRY.map((item) => ({ ...item, createdAt: item.createdAt || Date.now(), updatedAt: item.updatedAt || Date.now() }))
    await db.poetry.bulkPut(poetry)
  }
  return nextSettings
}

export async function saveSettings(patch: Partial<AppSettings>) {
  const current = await db.settings.get(SETTINGS_ID) ?? defaultSettings()
  const next = { ...current, ...patch, id: SETTINGS_ID, updatedAt: Date.now() }
  await db.settings.put(next)
  return next
}
