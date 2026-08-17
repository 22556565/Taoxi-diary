import { useState } from 'react'
import { Button } from './Button'
import { Icon } from './Icons'
import { db, nowMeta } from '../data/db'
import { dateKey } from '../domain/home'
import { createTodoDraft } from '../domain/tasks'
import type { Todo } from '../domain/product'

type RecordType = 'todo' | 'note' | 'countdown' | 'poetry' | 'mood'

export function CreateRecordModal({ onClose, onNavigate }: { onClose: () => void; onNavigate: (id: 'todos' | 'notes' | 'home' | 'mood') => void }) {
  const [type, setType] = useState<RecordType>('todo')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [targetAt, setTargetAt] = useState('')
  const [message, setMessage] = useState('')

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() && !content.trim()) { setMessage('请先输入内容'); return }
    if (type === 'todo') {
      const today = dateKey()
      const current = await db.todos.where('date').equals(today).toArray()
      if (current.length >= 20) { setMessage('今日待办已达到 20 条上限'); return }
      const draft = createTodoDraft(title.trim() || content.trim(), today, 'manual', current)
      await db.todos.put(draft as Todo)
      onClose(); onNavigate('todos'); return
    }
    if (type === 'note') {
      const id = crypto.randomUUID()
      await db.notes.put({ ...nowMeta(id), id, title: title.trim() || '未命名备忘录', content: content.trim(), imageIds: [], tags: [] })
      onClose(); onNavigate('notes'); return
    }
    if (type === 'countdown') {
      if (!targetAt) { setMessage('请选择目标日期和时间'); return }
      const id = crypto.randomUUID()
      await db.countdowns.put({ ...nowMeta(id), id, name: title.trim() || '重要日期', targetAt, type: '计划', pinned: false, reminders: ['08:00', '12:00', '18:00'], note: content.trim() })
      onClose(); onNavigate('home'); return
    }
    if (type === 'poetry') {
      const id = crypto.randomUUID()
      await db.poetry.put({ ...nowMeta(id), id, content: content.trim() || title.trim(), author: title.trim() || '佚名', source: '快速创建', excludedFromRandom: false, favorite: false })
      onClose(); onNavigate('home'); return
    }
    const id = crypto.randomUUID()
    await db.records.put({ ...nowMeta(id), id, kind: 'mood', payload: { date: dateKey(), title: title.trim() || '今天的情绪', detail: content.trim() } })
    onClose(); onNavigate('mood')
  }

  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal-card create-modal" role="dialog" aria-modal="true" aria-labelledby="create-record-title"><div className="modal-header"><div><p className="eyebrow">Taoxi日记</p><h2 id="create-record-title">新建记录</h2></div><Button aria-label="关闭新建记录" icon={<Icon name="close" size={18} />} onClick={onClose} /></div><div className="record-type-grid"><button className={type === 'todo' ? 'record-type active' : 'record-type'} type="button" onClick={() => setType('todo')}><Icon name="tasks" size={18} /><span>今日待办</span></button><button className={type === 'note' ? 'record-type active' : 'record-type'} type="button" onClick={() => setType('note')}><Icon name="notes" size={18} /><span>备忘录</span></button><button className={type === 'countdown' ? 'record-type active' : 'record-type'} type="button" onClick={() => setType('countdown')}><Icon name="calendar" size={18} /><span>重要日期</span></button><button className={type === 'poetry' ? 'record-type active' : 'record-type'} type="button" onClick={() => setType('poetry')}><Icon name="quote" size={18} /><span>诗句</span></button><button className={type === 'mood' ? 'record-type active' : 'record-type'} type="button" onClick={() => setType('mood')}><Icon name="mood" size={18} /><span>情绪记录</span></button></div><form onSubmit={save}><div className="field"><label htmlFor="quick-record-title">{type === 'todo' ? '待办内容' : type === 'countdown' ? '日期名称' : '标题'}</label><input id="quick-record-title" autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder={type === 'todo' ? '例如：整理照片' : '请输入标题'} /></div>{type === 'countdown' && <div className="field"><label htmlFor="quick-record-date">目标日期和时间</label><input id="quick-record-date" type="datetime-local" value={targetAt} onChange={(event) => setTargetAt(event.target.value)} /></div>}{type !== 'todo' && <div className="field"><label htmlFor="quick-record-content">{type === 'countdown' ? '备注' : '内容'}</label><textarea id="quick-record-content" value={content} onChange={(event) => setContent(event.target.value)} placeholder="可以稍后在对应模块继续完善" /></div>}{message && <div className="notice" role="alert">{message}</div>}<div className="form-actions"><Button type="button" onClick={onClose}>取消</Button><Button type="submit" tone="primary" icon={<Icon name="check" size={15} />}>保存并打开</Button></div></form></section></div>
}
