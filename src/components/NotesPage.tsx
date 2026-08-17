import { useEffect, useState } from 'react'
import { Button } from './Button'
import { Card } from './Card'
import { Icon } from './Icons'
import { ModalShell } from './ModalShell'
import type { AppSettings } from '../domain/product'
import type { Note } from '../data/db'
import { db, nowMeta } from '../data/db'
import { createParseFailure, parseArticleLink } from '../services/articleParser'
import { compressImage, validateImage } from '../services/media'

export function NotesPage({ settings }: { settings: AppSettings }) {
  const [notes, setNotes] = useState<Note[]>([])
  const [draft, setDraft] = useState({ title: '', content: '', sourceUrl: '' })
  const [quickUrl, setQuickUrl] = useState('')
  const [message, setMessage] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const chinese = settings.language === 'zh'
  const load = async () => setNotes(await db.notes.orderBy('updatedAt').reverse().toArray())
  useEffect(() => { void load() }, [])
  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!draft.title.trim() && !draft.content.trim() && !draft.sourceUrl.trim()) return
    let parsed = draft.sourceUrl.trim() ? createParseFailure(draft.sourceUrl.trim()) : undefined
    if (draft.sourceUrl.trim()) parsed = await parseArticleLink(draft.sourceUrl.trim())
    const id = crypto.randomUUID()
    await db.notes.put({ ...nowMeta(id), id, title: draft.title.trim() || parsed?.title || '未命名备忘录', content: draft.content.trim() || parsed?.content || '', sourceUrl: draft.sourceUrl.trim() || undefined, platform: parsed?.platform, imageIds: [], tags: [] })
    setDraft({ title: '', content: '', sourceUrl: '' }); setModalOpen(false); setMessage(parsed?.failed ? `链接已保存，解析状态：${parsed.failed}` : '备忘录已保存'); await load()
  }
  const captureLink = async (event: React.FormEvent) => {
    event.preventDefault()
    const sourceUrl = quickUrl.trim()
    if (!sourceUrl) return
    setMessage('正在分析链接…')
    const parsed = await parseArticleLink(sourceUrl)
    const id = crypto.randomUUID()
    await db.notes.put({ ...nowMeta(id), id, title: parsed.title || '收藏的文章', content: parsed.content || '', sourceUrl, platform: parsed.platform, imageIds: [], tags: ['链接收藏'] })
    setQuickUrl('')
    setMessage(parsed.failed ? `链接已收藏，暂未提取正文：${parsed.failed}` : '文章已分析并收藏')
    await load()
  }
  const remove = async (note: Note) => {
    if (!window.confirm(`确定删除“${note.title}”吗？`)) return
    await db.notes.delete(note.id)
    await load()
  }
  const upload = async (note: Note, file?: File) => { if (!file) return; try { validateImage(file); const blob = await compressImage(file); const id = crypto.randomUUID(); await db.images.put({ ...nowMeta(id), id, name: file.name, type: file.type as 'image/jpeg' | 'image/png', size: blob.size, blob }); await db.notes.put({ ...note, imageIds: [...note.imageIds, id], updatedAt: Date.now() }); await load(); setMessage('图片已保存到本地') } catch (error) { setMessage(error instanceof Error ? error.message : '图片保存失败') } }
  return <div className="workspace-page notes-workspace">
    <header className="workspace-heading"><div><span className="workspace-kicker">ARCHIVE / NOTES</span><h1>{chinese ? '我的备忘录' : 'My notes'}</h1><p>{chinese ? '收藏文章，也记录只属于自己的想法。' : 'Collect articles and keep private thoughts.'}</p></div><Button tone="primary" icon={<Icon name="pen" size={15} />} onClick={() => setModalOpen(true)}>{chinese ? '写备忘录' : 'Write note'}</Button></header>

    <Card className="link-capture-card"><div className="link-capture-heading"><span><Icon name="archive" size={18} /></span><div><strong>收藏文章</strong><p>粘贴抖音、微博、小红书或网页链接，分析结果保存在本机。</p></div></div><form className="link-capture-form" onSubmit={captureLink}><div><Icon name="link" size={17} /><input aria-label="文章链接" type="url" value={quickUrl} onChange={(event) => setQuickUrl(event.target.value)} placeholder="粘贴文章链接 https://…" /></div><Button tone="primary" type="submit" disabled={!quickUrl.trim()} icon={<Icon name="archive" size={15} />}>收藏</Button></form>{message && <div className="notice notes-status" role="status">{message}</div>}</Card>

    <section className="notes-archive"><div className="workspace-list-toolbar"><div><strong>已保存内容</strong><span>{notes.length} 条本地记录</span></div></div>{notes.length ? <div className="notes-list">{notes.map((note) => <article className="note-archive-row" key={note.id}><div className="note-archive-icon"><Icon name={note.sourceUrl ? 'link' : 'notes'} size={19} /></div><div className="note-archive-copy"><div className="note-meta"><span>{note.platform || (note.sourceUrl ? '网页收藏' : '私人备忘')}</span><time>{new Date(note.updatedAt).toLocaleDateString('zh-CN')}</time></div><h2>{note.title}</h2><p>{note.content || note.sourceUrl || '暂无摘要'}</p><div className="note-row-footer"><span>{note.imageIds.length ? `${note.imageIds.length} 张图片` : '无图片'}</span>{note.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div><div className="note-row-actions">{note.sourceUrl && <button className="icon-button" type="button" aria-label={`打开 ${note.title} 原文`} onClick={() => window.open(note.sourceUrl, '_blank', 'noopener,noreferrer')}><Icon name="external" size={16} /></button>}<label className="icon-button" aria-label={`给 ${note.title} 上传图片`}><Icon name="image" size={16} /><input hidden type="file" accept="image/jpeg,image/png" onChange={(event) => void upload(note, event.target.files?.[0])} /></label><button className="icon-button" type="button" aria-label={`删除备忘录 ${note.title}`} onClick={() => void remove(note)}><Icon name="trash" size={15} /></button></div></article>)}</div> : <Card><div className="empty">{chinese ? '还没有备忘录，从上方收藏文章或写下第一条记录。' : 'No notes yet.'}</div></Card>}</section>

    {modalOpen && <ModalShell title={chinese ? '新增备忘录' : 'New note'} onClose={() => setModalOpen(false)}><form onSubmit={save}><div className="field"><label htmlFor="note-title">{chinese ? '标题' : 'Title'}</label><input id="note-title" autoFocus value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></div><div className="field"><label htmlFor="note-content">{chinese ? '内容' : 'Content'}</label><textarea id="note-content" value={draft.content} onChange={(event) => setDraft({ ...draft, content: event.target.value })} /></div><div className="field"><label htmlFor="note-url">{chinese ? '文章链接（可选）' : 'Article link (optional)'}</label><input id="note-url" type="url" value={draft.sourceUrl} onChange={(event) => setDraft({ ...draft, sourceUrl: event.target.value })} placeholder="https://" /></div><div className="form-actions"><Button type="button" onClick={() => setModalOpen(false)}>取消</Button><Button tone="primary" type="submit" icon={<Icon name="pen" size={15} />}>{chinese ? '保存备忘录' : 'Save note'}</Button></div></form></ModalShell>}
  </div>
}
