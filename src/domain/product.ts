export const APP_NAME = 'Taoxi日记'
export const APP_SUBTITLE = 'A Private Life Journal'
export const TODO_LIMIT = 20
export const TRASH_RETENTION_MS = 24 * 60 * 60 * 1000
export const AUTO_LOCK_MINUTES = 30
export const COUNTDOWN_REMINDER_TIMES = ['08:00', '12:00', '18:00'] as const

export const NAV_ITEMS = [
  { id: 'home', label: '首页', labelEn: 'Home' },
  { id: 'hotspots', label: '今日热点资讯', labelEn: 'Today\'s Hotspots' },
  { id: 'todos', label: '我的待办', labelEn: 'My Tasks' },
  { id: 'notes', label: '我的备忘录', labelEn: 'My Notes' },
  { id: 'recurring', label: '周期重复任务', labelEn: 'Recurring Tasks' },
  { id: 'attendance', label: '考勤记录', labelEn: 'Attendance' },
  { id: 'about', label: '关于我', labelEn: 'About Me' },
  { id: 'fitness', label: '减脂计划', labelEn: 'Fitness Plan' },
  { id: 'energy', label: '还有精力', labelEn: 'More Energy' },
  { id: 'mood', label: '情绪日记', labelEn: 'Mood Journal' },
  { id: 'sleep', label: '睡眠与习惯', labelEn: 'Sleep & Habits' },
] as const

export type NavId = (typeof NAV_ITEMS)[number]['id'] | 'settings'
export type ThemeId = 'wechat' | 'cyberpunk' | 'anime'
export type Language = 'zh' | 'en'

export const NETWORKED_MODULES = ['hotspots', 'horoscope', 'article-parser', 'deepseek'] as const

export type RecordMeta = {
  id: string
  createdAt: number
  updatedAt: number
}

export type Todo = RecordMeta & {
  title: string
  date: string
  completed: boolean
  remind: boolean
  remindAt?: string
  source?: 'manual' | 'ai' | 'recurring' | 'fitness'
  priority?: 'low' | 'medium' | 'high'
}

export type Poetry = RecordMeta & {
  content: string
  author: string
  source: string
  excludedFromRandom: boolean
  favorite: boolean
}

export type AppSettings = RecordMeta & {
  language: Language
  theme: ThemeId
  darkMode: boolean
  welcomeMessage: string
  lockMinutes: number
    pinHash?: string
    profileName: string
    profileAvatar?: string
    profileAvatarScale?: number
    homeCoverImageId?: string
    lanyardImageId?: string
    appIconId?: string
  deepseekEndpoint?: string
  deepseekModel?: string
  deepseekApiKey?: string
  lastPoetryDate?: string
  lastPoetryId?: string
}

export type Countdown = RecordMeta & {
  name: string
  targetAt: string
  type: string
  cover?: string
  note?: string
  pinned: boolean
  reminders: string[]
}

export const DEFAULT_POETRY: Poetry[] = [
  { id: 'poetry-1', content: '海内存知己，天涯若比邻。', author: '王勃', source: '《送杜少府之任蜀州》', excludedFromRandom: false, favorite: false, createdAt: 0, updatedAt: 0 },
  { id: 'poetry-2', content: '行到水穷处，坐看云起时。', author: '王维', source: '《终南别业》', excludedFromRandom: false, favorite: false, createdAt: 0, updatedAt: 0 },
  { id: 'poetry-3', content: '且将新火试新茶，诗酒趁年华。', author: '苏轼', source: '《望江南·超然台作》', excludedFromRandom: false, favorite: false, createdAt: 0, updatedAt: 0 },
  { id: 'poetry-4', content: '山重水复疑无路，柳暗花明又一村。', author: '陆游', source: '《游山西村》', excludedFromRandom: false, favorite: false, createdAt: 0, updatedAt: 0 },
  { id: 'poetry-5', content: '长风破浪会有时，直挂云帆济沧海。', author: '李白', source: '《行路难·其一》', excludedFromRandom: false, favorite: false, createdAt: 0, updatedAt: 0 },
]
