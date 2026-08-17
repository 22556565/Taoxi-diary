import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from './components/Button'
import { Card } from './components/Card'
import { Icon, type IconName } from './components/Icons'
import { PinLock, PinSetup } from './components/PinScreens'
import { APP_NAME, APP_SUBTITLE, NAV_ITEMS, type AppSettings, type Language, type NavId, type ThemeId } from './domain/product'
import { t } from './domain/i18n'
import { ensureAppData, saveSettings } from './data/repository'
import { hashPin, PinGuard, requirePin } from './data/security'
import { HomePage } from './components/HomePage'
import { TasksPage } from './components/TasksPage'
import { NotesPage } from './components/NotesPage'
import { AttendancePage } from './components/AttendancePage'
import { AboutPage } from './components/AboutPage'
import { WellbeingPage } from './components/WellbeingPage'
import { EnergyPage } from './components/EnergyPage'
import { HotspotsPage } from './components/HotspotsPage'
import { HoroscopePage } from './components/HoroscopePage'
import { exportBackup, importBackup, parseBackup, serializeBackup } from './data/backup'
import { reminderCapability } from './domain/reminders'
import { SidebarProfile } from './components/SidebarProfile'
import { SidebarCheckin } from './components/SidebarCheckin'
import { ProfileEditor } from './components/ProfileEditor'
import { AppIconEditor } from './components/AppIconEditor'
import { deleteLocalImage, saveLocalImage, useLocalImage } from './services/localImage'
import { db } from './data/db'

const iconByNav: Record<Exclude<NavId, 'settings'>, IconName> = { home: 'home', hotspots: 'hotspots', todos: 'tasks', notes: 'notes', recurring: 'recurring', attendance: 'attendance', about: 'about', fitness: 'fitness', energy: 'energy', mood: 'mood', sleep: 'sleep' }
type Copy = (key: Parameters<typeof t>[1]) => string

function SettingsPage({ settings, copy, onSave, onLock }: { settings: AppSettings; copy: Copy; onSave: (patch: Partial<AppSettings>) => Promise<void>; onLock: () => void }) {
  const [restoreMode, setRestoreMode] = useState<'replace' | 'merge'>('replace')
  const [backupStatus, setBackupStatus] = useState('')
  const downloadBackup = async () => {
    const payload = await exportBackup()
    const blob = new Blob([serializeBackup(payload)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `taoxi-journal-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setBackupStatus('备份文件已生成，请妥善保管。')
  }
  const restoreBackup = async (file?: File) => {
    if (!file) return
    try {
      const payload = parseBackup(await file.text())
      const confirmed = window.confirm(`${restoreMode === 'replace' ? '覆盖' : '合并'}恢复本地记录？备份文件不加密。`)
      if (!confirmed) return
      await importBackup(payload, restoreMode)
      setBackupStatus('恢复完成，刷新页面后可看到全部本地记录。')
    } catch (error) {
      setBackupStatus(error instanceof Error ? error.message : '恢复失败')
    }
  }
  const capability = reminderCapability()
  return <>
    <div className="page-heading"><div><p className="eyebrow">{copy('settings')}</p><h1>{copy('settingsTitle')}</h1><p className="subheading">{APP_SUBTITLE}</p></div><Button onClick={onLock} icon={<Icon name="lock" size={16} />}>{copy('signOut')}</Button></div>
    <div className="grid grid-2">
      <Card><div className="card-header"><div className="card-title"><Icon name="palette" size={19} /><h2>{copy('appearance')}</h2></div></div><div className="field"><label htmlFor="language">{copy('language')}</label><select id="language" value={settings.language} onChange={(event) => void onSave({ language: event.target.value as Language })}><option value="zh">{copy('chinese')}</option><option value="en">{copy('english')}</option></select></div><div className="field"><label htmlFor="theme">{copy('theme')}</label><select id="theme" value={settings.theme} onChange={(event) => void onSave({ theme: event.target.value as ThemeId })}><option value="wechat">{copy('wechat')}</option><option value="cyberpunk">{copy('cyberpunk')}</option><option value="anime">{copy('anime')}</option></select></div><label className="toggle-row"><span>{copy('darkMode')}</span><input type="checkbox" checked={settings.darkMode} onChange={(event) => void onSave({ darkMode: event.target.checked })} /></label></Card>
      <ProfileEditor settings={settings} onSave={onSave} copy={copy} />
      <AppIconEditor settings={settings} onSave={onSave} />
      <LanyardEditor settings={settings} onSave={onSave} />
      <Card><div className="card-header"><div className="card-title"><Icon name="lock" size={19} /><h2>{copy('security')}</h2></div></div><div className="field"><label htmlFor="lock-minutes">{copy('lockAfter')}</label><input id="lock-minutes" type="number" min={1} max={180} value={settings.lockMinutes} onChange={(event) => void onSave({ lockMinutes: Math.max(1, Number(event.target.value) || 30) })} /></div><div className="privacy-strip"><Icon name="lock" size={16} />{copy('localData')}</div></Card>
      <Card><div className="card-header"><div className="card-title"><Icon name="backup" size={19} /><h2>{copy('backup')}</h2></div></div><p className="muted">{copy('localData')} 备份文件不加密。</p><div className="field"><label htmlFor="restore-mode">恢复方式</label><select id="restore-mode" value={restoreMode} onChange={(event) => setRestoreMode(event.target.value as 'replace' | 'merge')}><option value="replace">覆盖恢复</option><option value="merge">合并恢复</option></select></div><div className="form-actions"><Button onClick={() => void downloadBackup()} icon={<Icon name="backup" size={15} />}>导出备份</Button><label className="button button-quiet"><Icon name="backup" size={15} /><span>导入备份</span><input hidden type="file" accept="application/json,.json" onChange={(event) => void restoreBackup(event.target.files?.[0])} /></label></div>{backupStatus && <div className="notice" role="status">{backupStatus}</div>}<span className="source-tag">{copy('current')} · Edge</span></Card>
      <Card><div className="card-header"><div className="card-title"><Icon name="calendar" size={19} /><h2>通知与 PWA</h2></div></div><p className="muted">{capability.note}</p><span className="source-tag">浏览器通知：{capability.browserNotification ? '可用' : '当前环境不支持'}</span></Card>
      <Card><div className="card-header"><div className="card-title"><Icon name="sparkles" size={19} /><h2>DeepSeek AI</h2></div><span className="source-tag">仅主动调用</span></div><div className="field"><label htmlFor="deepseek-endpoint">API 地址</label><input id="deepseek-endpoint" value={settings.deepseekEndpoint ?? 'https://api.deepseek.com/chat/completions'} onChange={(event) => void onSave({ deepseekEndpoint: event.target.value })} /></div><div className="field"><label htmlFor="deepseek-model">模型名称</label><input id="deepseek-model" value={settings.deepseekModel ?? 'deepseek-chat'} onChange={(event) => void onSave({ deepseekModel: event.target.value })} /></div><div className="field"><label htmlFor="deepseek-key">API Key</label><input id="deepseek-key" type="password" value={settings.deepseekApiKey ?? ''} onChange={(event) => void onSave({ deepseekApiKey: event.target.value })} /></div><p className="muted">调用前会显示隐私提示，普通生活记录不会发送给外部服务。</p></Card>
    </div>
  </>
}

function BrandMark({ imageId }: { imageId?: string }) {
  const iconUrl = useLocalImage(imageId)
  return <span className="brand-mark">{iconUrl ? <img src={iconUrl} alt="" /> : <Icon name="quote" size={20} />}</span>
}

function LanyardEditor({ settings, onSave }: { settings: AppSettings; onSave: (patch: Partial<AppSettings>) => Promise<void> }) {
  const [message, setMessage] = useState('')
  const imageUrl = useLocalImage(settings.lanyardImageId)
  const upload = async (file?: File) => {
    if (!file) return
    try {
      const nextId = await saveLocalImage(file)
      const previousId = settings.lanyardImageId
      await onSave({ lanyardImageId: nextId })
      await deleteLocalImage(previousId)
      setMessage('挂绳图片已保存到本地')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '挂绳图片保存失败')
    }
  }
  const remove = async () => {
    await deleteLocalImage(settings.lanyardImageId)
    await onSave({ lanyardImageId: undefined })
    setMessage('已恢复默认挂绳')
  }
  return <section className="card"><div className="card-header"><div className="card-title"><Icon name="image" size={19} /><h2>导航栏挂绳</h2></div><span className="source-tag">固定 · 本地保存</span></div><div className="lanyard-editor"><div className="lanyard-editor-preview">{imageUrl ? <img src={imageUrl} alt="当前挂绳图片" /> : <Icon name="quote" size={24} />}</div><div><p className="muted">挂绳固定在深色模式按钮旁，可左右拖动并在松手后回摆。支持 JPG、PNG。</p><div className="form-actions profile-image-actions"><label className="button button-quiet"><Icon name="image" size={15} /><span>更换图片</span><input hidden type="file" accept="image/jpeg,image/png" onChange={(event) => void upload(event.target.files?.[0])} /></label>{settings.lanyardImageId && <Button onClick={() => void remove()} icon={<Icon name="trash" size={15} />}>恢复默认</Button>}</div></div></div>{message && <div className="notice" role="status">{message}</div>}</section>
}

function HeaderPoetry({ fallback }: { fallback: string }) {
  const [lines, setLines] = useState<{ id: string; content: string; author: string }[]>([])
  const [index, setIndex] = useState(0)
  useEffect(() => { void db.poetry.filter((item) => !item.excludedFromRandom).toArray().then(setLines) }, [])
  const line = lines[index]
  const next = () => setIndex((current) => lines.length > 1 ? (current + 1) % lines.length : current)
  return <div className="quote-bar"><button className="quote-content" type="button" onClick={next}>{line ? `「${line.content}」 · ${line.author}` : fallback}</button><button className="quote-next" type="button" onClick={next} aria-label="换一句诗"><Icon name="restart" size={13} /><span>换一句</span></button></div>
}

function Lanyard({ settings, onSave }: { settings: AppSettings; onSave: (patch: Partial<AppSettings>) => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [swinging, setSwinging] = useState(false)
  const dragRef = useRef<{ pointerId: number; startX: number } | undefined>(undefined)
  const movedRef = useRef(false)
  const imageUrl = useLocalImage(settings.lanyardImageId)
  const upload = async (file?: File) => {
    if (!file) return
    try {
      const nextId = await saveLocalImage(file)
      const previousId = settings.lanyardImageId
      await onSave({ lanyardImageId: nextId })
      await deleteLocalImage(previousId)
      setMessage('图片已更换')
      setOpen(false)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '图片更换失败')
    }
  }
  const restore = async () => {
    await deleteLocalImage(settings.lanyardImageId)
    await onSave({ lanyardImageId: undefined })
    setMessage('已恢复默认图片')
    setOpen(false)
  }
  const startDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX }
    movedRef.current = false
    setDragging(true)
    setSwinging(false)
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return
    const next = Math.max(-48, Math.min(48, event.clientX - dragRef.current.startX))
    if (Math.abs(next) > 3) movedRef.current = true
    setDragX(next)
  }
  const endDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return
    dragRef.current = undefined
    setDragging(false)
    setDragX(0)
    if (movedRef.current) {
      setSwinging(true)
      window.setTimeout(() => setSwinging(false), 850)
    }
  }
  const toggleMenu = () => { if (!movedRef.current) setOpen((current) => !current); movedRef.current = false }
  return <div className="header-lanyard-wrap"><button className={`header-lanyard ${dragging ? 'is-dragging' : ''} ${swinging ? 'is-swinging' : ''}`} style={dragging ? { transform: `translateX(${dragX}px) rotate(${dragX * 0.16}deg)` } : undefined} type="button" aria-label="拖动挂绳或打开图片设置" aria-expanded={open} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onClick={toggleMenu}><span className="lanyard-cord" /><span className="lanyard-tag">{imageUrl ? <img src={imageUrl} alt="" draggable={false} /> : <Icon name="quote" size={14} />}</span></button>{open && <div className="lanyard-popover"><strong>挂绳图片</strong><p>支持拖动摆动，图片只保存在当前浏览器。</p><label className="button button-primary"><Icon name="image" size={15} /><span>更换图片</span><input hidden type="file" accept="image/jpeg,image/png" onChange={(event) => void upload(event.target.files?.[0])} /></label>{settings.lanyardImageId && <Button icon={<Icon name="restart" size={15} />} onClick={() => void restore()}>恢复默认</Button>}</div>}<span className="sr-only" aria-live="polite">{message}</span></div>
}

function SettingsModal({ settings, copy, onSave, onLock, onClose }: { settings: AppSettings; copy: Copy; onSave: (patch: Partial<AppSettings>) => Promise<void>; onLock: () => void; onClose: () => void }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal-card settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title"><div className="modal-header"><div><p className="eyebrow">Taoxi日记</p><h2 id="settings-modal-title">设置</h2></div><Button aria-label="关闭设置" icon={<Icon name="close" size={18} />} onClick={onClose} /></div><SettingsPage settings={settings} copy={copy} onSave={onSave} onLock={onLock} /></section></div>
}

function Dashboard({ settings, copy, active, onSettingsChange }: { settings: AppSettings; copy: Copy; active: NavId; onSettingsChange: (patch: Partial<AppSettings>) => Promise<void> }) {
  return <>
    {active === 'home' ? <HomePage settings={settings} onSettingsChange={onSettingsChange} /> : active === 'hotspots' ? <HotspotsPage settings={settings} /> : active === 'todos' ? <TasksPage settings={settings} /> : active === 'recurring' ? <TasksPage settings={settings} recurringOnly /> : active === 'notes' ? <NotesPage settings={settings} /> : active === 'attendance' ? <AttendancePage settings={settings} /> : active === 'about' ? <AboutPage settings={settings} /> : active === 'fitness' ? <WellbeingPage settings={settings} mode="fitness" /> : active === 'mood' ? <WellbeingPage settings={settings} mode="mood" /> : active === 'sleep' ? <WellbeingPage settings={settings} mode="sleep" /> : active === 'energy' ? <EnergyPage settings={settings} /> : <div className="grid grid-2"><Card className="welcome"><div className="card-header"><div className="card-title"><Icon name="home" size={20} /><h2>{settings.welcomeMessage}</h2></div><span className="source-tag">{copy('localFirst')}</span></div><p className="muted">{copy('privacySubtitle')}。{copy('localData')}</p></Card><Card><div className="empty">{copy('stageNote')}</div></Card></div>}
  </>
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [active, setActive] = useState<NavId>('home')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [locked, setLocked] = useState(true)
  const guardRef = useRef<PinGuard | null>(null)
  useEffect(() => { void ensureAppData().then((next) => { setSettings(next); guardRef.current = new PinGuard(next.lockMinutes); setLocked(Boolean(next.pinHash)); setReady(true) }) }, [])
  useEffect(() => { if (!ready || !settings?.pinHash || locked) return; const onActivity = () => guardRef.current?.touch(); const timer = window.setInterval(() => { if (guardRef.current?.shouldLock()) setLocked(true) }, 15_000); window.addEventListener('pointerdown', onActivity); window.addEventListener('keydown', onActivity); return () => { window.clearInterval(timer); window.removeEventListener('pointerdown', onActivity); window.removeEventListener('keydown', onActivity) } }, [ready, locked, settings?.pinHash])
  const applySettings = async (patch: Partial<AppSettings>) => { const next = await saveSettings(patch); setSettings(next); if (patch.lockMinutes) guardRef.current = new PinGuard(next.lockMinutes, guardRef.current?.snapshot) }
  const copy = useMemo<Copy | undefined>(() => settings ? (key) => t(settings.language, key) : undefined, [settings])
  if (!ready || !settings || !copy) return <div className="lock-screen"><div className="muted">Taoxi日记正在打开本地空间…</div></div>
  if (!settings.pinHash) return <PinSetup copy={{ title: copy('setupTitle'), hint: copy('setupHint'), pin: copy('pin'), confirm: copy('confirmPin'), enter: copy('enter'), mismatch: copy('pinMismatch'), invalid: copy('pinInvalid') }} onComplete={async (pin) => { const next = await saveSettings({ pinHash: await hashPin(pin) }); setSettings(next); guardRef.current = new PinGuard(next.lockMinutes, { locked: false }); setLocked(false) }} />
  if (locked) return <PinLock copy={{ title: copy('unlockTitle'), hint: copy('unlockHint'), pin: copy('pin'), unlock: copy('unlock'), wrong: copy('wrongPin'), blocked: copy('lockedOut') }} onUnlock={async (pin) => { if (!guardRef.current || !settings.pinHash) throw new Error(copy('wrongPin')); await requirePin(pin, settings.pinHash, guardRef.current); setLocked(false) }} />
  const themeClass = `theme-${settings.theme}${settings.darkMode ? ' is-dark' : ''}`
  const openSettings = () => { setSettingsOpen(true); setDrawerOpen(false) }
  const lockApp = () => { guardRef.current?.lock(); setSettingsOpen(false); setLocked(true) }
  return <div className={`app-shell ${themeClass}`}><header className="app-header"><Button className="mobile-only icon-button" aria-label={copy('openNav')} icon={<Icon name="menu" />} onClick={() => setDrawerOpen(true)} /><button className="brand" type="button" onClick={() => { setActive('home'); setDrawerOpen(false) }}><BrandMark imageId={settings.appIconId} /><span><strong>{APP_NAME}</strong><small>{active === 'home' ? APP_SUBTITLE : copy('privacy')}</small></span></button><SidebarProfile settings={settings} onEdit={openSettings} /><HeaderPoetry fallback={`「先把日子过成一首诗。」 · ${copy('poetry')}`} /><div className="header-actions"><Lanyard settings={settings} onSave={applySettings} /><button className="icon-button" type="button" aria-label={copy('toggleDark')} onClick={() => void applySettings({ darkMode: !settings.darkMode })}><Icon name={settings.darkMode ? 'sun' : 'moon'} size={18} /></button><button className="icon-button" type="button" aria-label={copy('settings')} onClick={openSettings}><Icon name="settings" size={18} /></button></div></header><div className="layout"><aside className={`sidebar ${drawerOpen ? 'open' : ''}`}><SidebarCheckin /><div className="nav-label">{copy('lifeRecord')}</div><nav className="nav-list" aria-label={copy('lifeRecord')}>{NAV_ITEMS.map((item) => <button key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`} type="button" onClick={() => { setActive(item.id); setDrawerOpen(false) }}><Icon name={iconByNav[item.id]} size={17} /><span>{settings.language === 'zh' ? item.label : item.labelEn}</span><Icon name="chevron" size={14} /></button>)}</nav></aside>{drawerOpen && <button className="drawer-scrim" type="button" aria-label="关闭导航" onClick={() => setDrawerOpen(false)} />}<main className="main"><Dashboard settings={settings} copy={copy} active={active} onSettingsChange={applySettings} /></main></div>{settingsOpen && <SettingsModal settings={settings} copy={copy} onSave={applySettings} onLock={lockApp} onClose={() => setSettingsOpen(false)} />}</div>
}
