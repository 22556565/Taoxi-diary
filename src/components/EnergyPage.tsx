import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from './Button'
import { Card } from './Card'
import { Icon } from './Icons'
import type { AppSettings } from '../domain/product'
import { db, nowMeta } from '../data/db'
import { createMines, focusStateAfter, scoreMbti, type FocusState } from '../domain/energy'
import { HoroscopePage } from './HoroscopePage'

const encouragements = ['慢一点，也是在向前。', '今天的你，已经做得很好。', '把注意力放回此刻。', '给自己留一点呼吸的空白。']
const questions = Array.from({ length: 60 }, (_, index) => ({
  dimension: (['EI', 'SN', 'TF', 'JP'] as const)[index % 4],
  text: `第 ${index + 1} 题：在这个情境中，你更倾向于选择前一种方式吗？`,
}))
const MINE_SIZE = 8
const MINE_COUNT = 10

type GameTab = 'woodfish' | 'mines' | 'mbti' | 'focus' | 'horoscope'
type MineStatus = 'playing' | 'won' | 'lost'

function mineNeighbors(index: number) {
  const row = Math.floor(index / MINE_SIZE)
  const column = index % MINE_SIZE
  const neighbors: number[] = []
  for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
      if (rowOffset === 0 && columnOffset === 0) continue
      const nextRow = row + rowOffset
      const nextColumn = column + columnOffset
      if (nextRow >= 0 && nextRow < MINE_SIZE && nextColumn >= 0 && nextColumn < MINE_SIZE) {
        neighbors.push(nextRow * MINE_SIZE + nextColumn)
      }
    }
  }
  return neighbors
}

function adjacentMines(index: number, mines: Set<number>) {
  return mineNeighbors(index).filter((neighbor) => mines.has(neighbor)).length
}

function openSafeArea(start: number, mines: Set<number>, opened: Set<number>, flagged: Set<number>) {
  const next = new Set(opened)
  const queue = [start]
  while (queue.length) {
    const index = queue.shift()!
    if (next.has(index) || flagged.has(index) || mines.has(index)) continue
    next.add(index)
    if (adjacentMines(index, mines) === 0) {
      for (const neighbor of mineNeighbors(index)) if (!next.has(neighbor)) queue.push(neighbor)
    }
  }
  return next
}

function playWoodfishSound() {
  const context = new AudioContext()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(220, context.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(120, context.currentTime + 0.12)
  gain.gain.setValueAtTime(0.0001, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.34, context.currentTime + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.2)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + 0.22)
  oscillator.addEventListener('ended', () => void context.close())
}

function playMineExplosionSound() {
  const context = new AudioContext()
  const duration = 0.48
  const sampleCount = Math.floor(context.sampleRate * duration)
  const buffer = context.createBuffer(1, sampleCount, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < sampleCount; index++) {
    const progress = index / sampleCount
    samples[index] = (Math.random() * 2 - 1) * Math.pow(1 - progress, 2.4)
  }

  const noise = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const noiseGain = context.createGain()
  noise.buffer = buffer
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(820, context.currentTime)
  filter.frequency.exponentialRampToValueAtTime(110, context.currentTime + duration)
  noiseGain.gain.setValueAtTime(0.18, context.currentTime)
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration)
  noise.connect(filter)
  filter.connect(noiseGain)
  noiseGain.connect(context.destination)

  const impact = context.createOscillator()
  const impactGain = context.createGain()
  impact.type = 'triangle'
  impact.frequency.setValueAtTime(105, context.currentTime)
  impact.frequency.exponentialRampToValueAtTime(38, context.currentTime + 0.24)
  impactGain.gain.setValueAtTime(0.16, context.currentTime)
  impactGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.3)
  impact.connect(impactGain)
  impactGain.connect(context.destination)

  noise.start()
  impact.start()
  impact.stop(context.currentTime + 0.3)
  noise.addEventListener('ended', () => void context.close())
}

function WoodfishGraphic() {
  return <svg className="woodfish-graphic" viewBox="0 0 360 250" role="img" aria-label="电子木鱼">
    <defs>
      <linearGradient id="woodfish-body-paint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e3b470" /><stop offset="1" stopColor="#a86834" /></linearGradient>
      <linearGradient id="woodfish-stick-paint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9a05f" /><stop offset="1" stopColor="#8f5229" /></linearGradient>
    </defs>
    <g className="woodfish-stick"><circle cx="250" cy="56" r="30" fill="url(#woodfish-stick-paint)" /><rect x="242" y="75" width="18" height="118" rx="9" fill="url(#woodfish-stick-paint)" transform="rotate(-35 251 134)" /></g>
    <g className="woodfish-body"><path d="M65 125 C71 78 119 55 186 66 C231 73 267 107 278 154 C283 176 278 197 265 213 C227 204 184 207 139 218 C89 211 55 181 65 125Z" fill="url(#woodfish-body-paint)" /><path d="M90 143 C131 125 177 124 231 145" fill="none" stroke="#fff7ea" strokeWidth="18" strokeLinecap="round" /><path d="M72 171 C91 183 105 194 113 211" fill="none" stroke="#8c4e2e" strokeWidth="9" strokeLinecap="round" /></g>
  </svg>
}

export function EnergyPage({ settings }: { settings: AppSettings }) {
  const [activeTab, setActiveTab] = useState<GameTab>('woodfish')
  const [woodfish, setWoodfish] = useState(0)
  const woodfishRef = useRef(0)
  const [strikeKey, setStrikeKey] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [mbtiIndex, setMbtiIndex] = useState(0)
  const [answers, setAnswers] = useState<{ dimension: 'EI' | 'SN' | 'TF' | 'JP'; side: 'first' | 'second' }[]>([])
  const [mbtiResult, setMbtiResult] = useState('')
  const [mineSet, setMineSet] = useState(() => createMines(MINE_SIZE, MINE_COUNT))
  const [opened, setOpened] = useState<Set<number>>(new Set())
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const [mineStatus, setMineStatus] = useState<MineStatus>('playing')
  const [flagMode, setFlagMode] = useState(false)
  const [focus, setFocus] = useState<{ state: FocusState; remaining: number }>({ state: 'idle', remaining: 25 * 60 })
  const chinese = settings.language === 'zh'

  useEffect(() => {
    void db.records.where('kind').equals('woodfish').toArray().then((records) => {
      const latest = records.sort((a, b) => b.updatedAt - a.updatedAt)[0]
      const count = Number(latest?.payload.count ?? 0)
      woodfishRef.current = Number.isFinite(count) ? count : 0
      setWoodfish(woodfishRef.current)
    })
  }, [])

  useEffect(() => {
    if (focus.state !== 'running') return
    const timer = window.setInterval(() => setFocus((current) => focusStateAfter(current.state, 'tick', current.remaining)), 1000)
    return () => window.clearInterval(timer)
  }, [focus.state])

  const currentQuestion = questions[mbtiIndex]
  const encouragement = useMemo(() => encouragements[Math.floor(Date.now() / 60_000) % encouragements.length], [])

  const tapWoodfish = async () => {
    woodfishRef.current += 1
    const next = woodfishRef.current
    setWoodfish(next)
    setStrikeKey((key) => key + 1)
    if (soundEnabled) playWoodfishSound()
    const id = 'woodfish-total'
    await db.records.put({ ...nowMeta(id), id, kind: 'woodfish', payload: { count: next, date: new Date().toISOString() } })
  }

  const resetWoodfish = async () => {
    woodfishRef.current = 0
    setWoodfish(0)
    await db.records.where('kind').equals('woodfish').delete()
  }

  const answer = (side: 'first' | 'second') => {
    const next = [...answers, { dimension: currentQuestion.dimension, side }]
    if (mbtiIndex >= questions.length - 1) {
      setAnswers(next)
      setMbtiResult(scoreMbti(next))
    } else {
      setAnswers(next)
      setMbtiIndex(mbtiIndex + 1)
    }
  }

  const restartMines = () => {
    setMineSet(createMines(MINE_SIZE, MINE_COUNT))
    setOpened(new Set())
    setFlagged(new Set())
    setMineStatus('playing')
    setFlagMode(false)
  }

  const toggleFlag = (index: number) => {
    if (mineStatus !== 'playing' || opened.has(index)) return
    setFlagged((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else if (next.size < MINE_COUNT) next.add(index)
      return next
    })
  }

  const openMine = (index: number) => {
    if (mineStatus !== 'playing' || flagged.has(index)) return
    if (flagMode) {
      toggleFlag(index)
      return
    }
    let activeMines = mineSet
    if (opened.size === 0 && activeMines.has(index)) {
      activeMines = createMines(MINE_SIZE, MINE_COUNT, index)
      setMineSet(activeMines)
    }
    if (activeMines.has(index)) {
      playMineExplosionSound()
      setOpened(new Set([...opened, ...activeMines]))
      setMineStatus('lost')
      return
    }
    const next = openSafeArea(index, activeMines, opened, flagged)
    setOpened(next)
    if (next.size >= MINE_SIZE * MINE_SIZE - MINE_COUNT) setMineStatus('won')
  }

  const minutes = String(Math.floor(focus.remaining / 60)).padStart(2, '0')
  const seconds = String(focus.remaining % 60).padStart(2, '0')
  const tabLabels: { id: GameTab; label: string }[] = [
    { id: 'woodfish', label: '电子木鱼' },
    { id: 'mines', label: '扫雷' },
    { id: 'mbti', label: 'MBTI' },
    { id: 'focus', label: '专注计时' },
    { id: 'horoscope', label: '星座运势' },
  ]

  return <div className="energy-page">
    <Card className="energy-game">
      <div className="energy-game-heading"><div><span className="energy-kicker"><Icon name="game" size={15} />SLACKING MINI GAME</span><h2>{chinese ? '摸鱼小游戏' : 'Small break games'}</h2><p>{chinese ? '适度放松，效率更高。' : 'A short pause for better focus.'}</p></div></div>
      <div className="energy-tabs" role="tablist" aria-label="小游戏选择">{tabLabels.map((tab) => <button key={tab.id} className={activeTab === tab.id ? 'active' : ''} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}</div>

      {activeTab === 'woodfish' && <section className="woodfish-panel" aria-label="电子木鱼">
        <button className="sound-toggle" type="button" aria-label={soundEnabled ? '关闭木鱼声音' : '打开木鱼声音'} onClick={() => setSoundEnabled((enabled) => !enabled)}><Icon name={soundEnabled ? 'volume' : 'mute'} size={18} /></button>
        <button key={strikeKey} className={`woodfish-hit-area ${strikeKey ? 'is-striking' : ''}`} type="button" onClick={() => void tapWoodfish()} aria-label="敲木鱼，功德加一"><span className="woodfish-float" aria-hidden="true">功德 +1</span><WoodfishGraphic /></button>
        <div className="woodfish-total"><span>总功德</span><strong>{woodfish}</strong><p>{encouragement}</p></div>
        <Button icon={<Icon name="restart" size={15} />} onClick={() => void resetWoodfish()}>重置总功德</Button>
      </section>}

      {activeTab === 'mines' && <section className="mines-panel" aria-label="扫雷游戏">
        <div className="mine-toolbar"><div><strong>{mineStatus === 'won' ? '挑战成功' : mineStatus === 'lost' ? '踩到地雷' : '找出所有安全格'}</strong><span>{MINE_COUNT - flagged.size} 个雷待标记</span></div><div className="form-actions"><Button className={flagMode ? 'is-selected' : ''} icon={<Icon name="flag" size={15} />} onClick={() => setFlagMode((mode) => !mode)}>{flagMode ? '标记模式已开' : '标记模式'}</Button><Button icon={<Icon name="restart" size={15} />} onClick={restartMines}>重新开始</Button></div></div>
        <div className={`mine-grid ${mineStatus !== 'playing' ? `is-${mineStatus}` : ''}`}>{Array.from({ length: MINE_SIZE * MINE_SIZE }, (_, index) => {
          const isOpen = opened.has(index)
          const isMine = mineSet.has(index)
          const count = isOpen && !isMine ? adjacentMines(index, mineSet) : 0
          return <button key={index} className={`mine-cell ${isOpen ? 'open' : ''} ${flagged.has(index) ? 'flagged' : ''} mine-value-${count}`} type="button" aria-label={isOpen ? isMine ? '地雷' : `已打开，周围 ${count} 个雷` : flagged.has(index) ? '已标记' : '未打开方格'} onClick={() => openMine(index)} onContextMenu={(event) => { event.preventDefault(); toggleFlag(index) }}>{isOpen && isMine ? <Icon name="bomb" size={16} /> : flagged.has(index) ? <Icon name="flag" size={15} /> : isOpen && count > 0 ? count : null}</button>
        })}</div>
        <p className="mine-help">点击翻开方格；手机可开启标记模式，电脑可右键标记。</p>
      </section>}

      {activeTab === 'mbti' && <section className="simple-game-panel">{mbtiResult ? <div className="empty"><strong className="mbti-result">{mbtiResult}</strong><p>人格结果仅用于自我了解。</p><Button onClick={() => { setMbtiIndex(0); setAnswers([]); setMbtiResult('') }}>重新测试</Button></div> : <div><span className="source-tag">{mbtiIndex + 1} / 60</span><p className="mbti-question">{currentQuestion.text}</p><div className="form-actions"><Button onClick={() => answer('first')}>更倾向前一种</Button><Button tone="primary" onClick={() => answer('second')}>更倾向后一种</Button></div></div>}</section>}

      {activeTab === 'focus' && <section className="simple-game-panel focus-panel"><div className="focus-time">{minutes}:{seconds}</div><p>{focus.state === 'done' ? '本轮专注已完成。' : '把接下来的时间留给一件事。'}</p><div className="form-actions"><Button tone="primary" onClick={() => setFocus(focusStateAfter(focus.state, 'start', focus.remaining))}>开始</Button><Button onClick={() => setFocus(focusStateAfter(focus.state, 'pause', focus.remaining))}>暂停</Button><Button onClick={() => setFocus(focusStateAfter(focus.state, 'reset', focus.remaining))}>重置</Button></div></section>}
      {activeTab === 'horoscope' && <HoroscopePage settings={settings} embedded />}
    </Card>
  </div>
}
