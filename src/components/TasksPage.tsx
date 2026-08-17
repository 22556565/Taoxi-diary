import { useEffect, useState } from 'react'
import { Button } from './Button'
import { Card } from './Card'
import { Icon } from './Icons'
import type { AppSettings, Todo } from '../domain/product'
import type { RecurringTask } from '../data/db'
import { db, nowMeta } from '../data/db'
import { createTodoDraft, recurringMatches, recurringTodoId, removeExpiredTrash, trashFromTodo } from '../domain/tasks'
import { dateKey } from '../domain/home'
import { requestNotificationPermission } from '../services/notifications'
import { ModalShell } from './ModalShell'

export function TasksPage({ settings, recurringOnly = false }: { settings: AppSettings; recurringOnly?: boolean }) {
  const today = dateKey()
  const [todos, setTodos] = useState<Todo[]>([])
  const [trashCount, setTrashCount] = useState(0)
  const [recurring, setRecurring] = useState<RecurringTask[]>([])
  const [selectedForDelete, setSelectedForDelete] = useState<Set<string>>(new Set())
  const [title, setTitle] = useState('')
  const [remind, setRemind] = useState(false)
  const [remindAt, setRemindAt] = useState('09:00')
  const [priority, setPriority] = useState<NonNullable<Todo['priority']>>('medium')
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all')
  const [frequency, setFrequency] = useState<RecurringTask['frequency']>('daily')
  const [taskDraft, setTaskDraft] = useState({ title: '', startDate: today, endDate: '', remindAt: '09:00', weekdays: [1], monthDay: 1 })
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const chinese = settings.language === 'zh'

  const generateRecurring = async () => {
    const rules = await db.recurringTasks.toArray()
    for (const rule of rules) {
      if (!recurringMatches(rule, new Date())) continue
      const id = recurringTodoId(rule.id, today)
      if (await db.todos.get(id)) continue
      const existing = await db.todos.where('date').equals(today).count()
      if (existing < 20) await db.todos.put({ ...nowMeta(id), id, title: rule.title, date: today, completed: false, remind: rule.remind, remindAt: rule.remindAt, source: 'recurring' })
    }
  }

  const load = async () => {
    await generateRecurring()
    const [taskList, trashList, recurringList] = await Promise.all([
      db.todos.where('date').equals(today).toArray(),
      db.trash.toArray(),
      db.recurringTasks.toArray(),
    ])
    setTodos(taskList)
    setTrashCount(removeExpiredTrash(trashList).length)
    setRecurring(recurringList)
  }

  useEffect(() => { void load() }, [today])

  const addTodo = async (event: React.FormEvent) => {
    event.preventDefault()
    const current = await db.todos.where('date').equals(today).toArray()
    const todo = createTodoDraft(title, today, 'manual', current)
    await db.todos.put({ ...todo, remind, remindAt: remind ? remindAt : undefined, priority })
    setTitle('')
    setRemind(false)
    await load()
  }

  const toggleComplete = async (todo: Todo) => {
    await db.todos.put({ ...todo, completed: !todo.completed, updatedAt: Date.now() })
    await load()
  }

  const toggleDeleteSelection = (id: string) => {
    setSelectedForDelete((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const deleteSelected = async () => {
    const selected = todos.filter((todo) => selectedForDelete.has(todo.id))
    if (!selected.length || !window.confirm(`确定删除已勾选的 ${selected.length} 条待办吗？删除后会进入回收站。`)) return
    await db.transaction('rw', db.todos, db.trash, async () => {
      for (const todo of selected) {
        await db.trash.put(trashFromTodo(todo))
        await db.todos.delete(todo.id)
      }
    })
    setSelectedForDelete(new Set())
    await load()
  }

  const addRecurring = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!taskDraft.title.trim()) return
    const id = crypto.randomUUID()
    await db.recurringTasks.put({ ...nowMeta(id), id, title: taskDraft.title.trim(), frequency, weekdays: taskDraft.weekdays, monthDay: taskDraft.monthDay, startDate: taskDraft.startDate, endDate: taskDraft.endDate || undefined, remind: true, remindAt: taskDraft.remindAt, enabled: true })
    setTaskDraft({ ...taskDraft, title: '' })
    setTaskModalOpen(false)
    await load()
  }

  const enableNotifications = async () => { await requestNotificationPermission() }

  if (recurringOnly) return <>
    <div className="module-toolbar"><span /><Button tone="primary" icon={<Icon name="plus" size={15} />} onClick={() => setTaskModalOpen(true)}>{chinese ? '新增周期任务' : 'New recurring task'}</Button></div>
    <div className="grid grid-2">
      <Card><div className="card-header"><div className="card-title"><Icon name="recurring" size={20} /><h2>{chinese ? '周期重复任务' : 'Recurring tasks'}</h2></div></div><p className="muted">{chinese ? '到期后自动生成当天待办，并按设定时间提醒。' : 'Generate today tasks from local recurring rules.'}</p></Card>
      <Card><div className="card-header"><div className="card-title"><Icon name="calendar" size={20} /><h2>{chinese ? '已设置的周期任务' : 'Recurring rules'}</h2></div></div>{recurring.length ? <div className="list">{recurring.map((rule) => <div className="list-row" key={rule.id}><div><strong>{rule.title}</strong><p>{rule.frequency} · {rule.startDate}{rule.endDate ? ` - ${rule.endDate}` : ''}</p></div><Button aria-label={`删除周期任务 ${rule.title}`} icon={<Icon name="trash" size={15} />} onClick={() => void db.recurringTasks.delete(rule.id).then(load)} /></div>)}</div> : <div className="empty">{chinese ? '还没有周期任务。' : 'No recurring rules yet.'}</div>}</Card>
    </div>
    {taskModalOpen && <ModalShell title={chinese ? '新增周期任务' : 'New recurring task'} onClose={() => setTaskModalOpen(false)}><form onSubmit={addRecurring}><div className="field"><label htmlFor="recurring-title">{chinese ? '任务名称' : 'Task name'}</label><input id="recurring-title" autoFocus value={taskDraft.title} onChange={(event) => setTaskDraft({ ...taskDraft, title: event.target.value })} /></div><div className="field"><label htmlFor="frequency">{chinese ? '循环方式' : 'Frequency'}</label><select id="frequency" value={frequency} onChange={(event) => setFrequency(event.target.value as RecurringTask['frequency'])}><option value="daily">每天</option><option value="weekly">每周指定星期</option><option value="monthly">每月指定日期</option></select></div><div className="grid grid-2"><div className="field"><label htmlFor="start-date">开始日期</label><input id="start-date" type="date" value={taskDraft.startDate} onChange={(event) => setTaskDraft({ ...taskDraft, startDate: event.target.value })} /></div><div className="field"><label htmlFor="end-date">结束日期</label><input id="end-date" type="date" value={taskDraft.endDate} onChange={(event) => setTaskDraft({ ...taskDraft, endDate: event.target.value })} /></div></div>{frequency === 'monthly' && <div className="field"><label htmlFor="month-day">每月日期</label><input id="month-day" type="number" min={1} max={31} value={taskDraft.monthDay} onChange={(event) => setTaskDraft({ ...taskDraft, monthDay: Number(event.target.value) })} /></div>}<div className="field"><label htmlFor="recurring-remind">提醒时间</label><input id="recurring-remind" type="time" value={taskDraft.remindAt} onChange={(event) => setTaskDraft({ ...taskDraft, remindAt: event.target.value })} /></div><div className="form-actions"><Button type="button" onClick={() => void enableNotifications()}>开启浏览器提醒</Button><Button tone="primary" type="submit">保存周期任务</Button></div></form></ModalShell>}
  </>

  const visibleTodos = todos.filter((todo) => filter === 'all' || (filter === 'done' ? todo.completed : !todo.completed))
  const completedCount = todos.filter((todo) => todo.completed).length

  return <div className="workspace-page tasks-workspace">
    <header className="workspace-heading"><div><span className="workspace-kicker">WORKSPACE / TASKS</span><h1>{chinese ? '今日待办' : 'Today tasks'}</h1><p>{chinese ? '把今天要做的事放在一个清晰的列表里。' : 'Keep today in one clear list.'}</p></div>{selectedForDelete.size > 0 && <Button tone="danger" icon={<Icon name="trash" size={15} />} onClick={() => void deleteSelected()}>删除已选（{selectedForDelete.size}）</Button>}</header>

    <Card className="workspace-compose-card">
      <form className="task-quick-form" onSubmit={addTodo}>
        <div className="task-main-input"><Icon name="plus" size={18} /><input aria-label="待办内容" value={title} maxLength={80} onChange={(event) => setTitle(event.target.value)} placeholder={chinese ? '添加一项今天要完成的事…' : 'Add something for today…'} /></div>
        <select aria-label="优先级" value={priority} onChange={(event) => setPriority(event.target.value as NonNullable<Todo['priority']>)}><option value="high">高优先级</option><option value="medium">普通</option><option value="low">低优先级</option></select>
        <label className="task-reminder-toggle"><input type="checkbox" checked={remind} onChange={(event) => setRemind(event.target.checked)} /><span>提醒</span></label>
        {remind && <input className="task-time-input" aria-label="提醒时间" type="time" value={remindAt} onChange={(event) => setRemindAt(event.target.value)} />}
        <Button tone="primary" type="submit" icon={<Icon name="plus" size={15} />} disabled={!title.trim() || todos.length >= 20}>添加</Button>
      </form>
    </Card>

    <section className="workspace-list-section">
      <div className="workspace-list-toolbar"><div><strong>当前任务</strong><span>{completedCount} 项已完成</span></div><div className="workspace-filters" role="group" aria-label="筛选待办">{([['all', '全部'], ['open', '待完成'], ['done', '已完成']] as const).map(([id, label]) => <button className={filter === id ? 'active' : ''} type="button" key={id} onClick={() => setFilter(id)}>{label}</button>)}</div></div>
      <Card className="task-list-card">{visibleTodos.length ? <div className="task-workspace-list">{visibleTodos.map((todo) => { const selected = selectedForDelete.has(todo.id); return <div className="task-workspace-row" key={todo.id}><button className="task-content-button" type="button" onClick={() => void toggleComplete(todo)}><span className={`task-status-dot priority-${todo.priority ?? 'medium'} ${todo.completed ? 'done' : ''}`}>{todo.completed && <Icon name="check" size={12} />}</span><span><strong className={todo.completed ? 'completed-text' : ''}>{todo.title}</strong><small>{todo.remind ? `提醒 ${todo.remindAt}` : '不提醒'} · {todo.source === 'recurring' ? '周期生成' : '手动添加'}</small></span></button><span className={`priority-label priority-${todo.priority ?? 'medium'}`}>{todo.priority === 'high' ? '高' : todo.priority === 'low' ? '低' : '普通'}</span><Button className="todo-complete-button" onClick={() => void toggleComplete(todo)}>{todo.completed ? '恢复' : '完成'}</Button><button className={`todo-delete-check ${selected ? 'checked' : ''}`} type="button" title="勾选后可删除" aria-label={selected ? `取消选择删除 ${todo.title}` : `选择删除 ${todo.title}`} aria-pressed={selected} onClick={() => toggleDeleteSelection(todo.id)}>{selected && <Icon name="check" size={12} />}</button></div> })}</div> : <div className="empty">{todos.length ? '当前筛选下没有待办。' : '今天还没有待办，从上方添加第一项。'}</div>}<footer className="task-usage-footer"><span>今日已使用</span><strong>{todos.length} / 20 条</strong><span>{trashCount ? `${trashCount} 条在回收站` : '仅保存在当前设备'}</span></footer></Card>
    </section>
  </div>
}
