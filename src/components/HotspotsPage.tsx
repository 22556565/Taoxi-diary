import { useState } from 'react'
import { Button } from './Button'
import { Card } from './Card'
import { Icon } from './Icons'
import type { AppSettings } from '../domain/product'
import type { Hotspot } from '../services/network'
import { fetchHotspots } from '../services/network'

export function HotspotsPage({ settings }: { settings: AppSettings }) {
  const [items, setItems] = useState<Hotspot[]>([])
  const [status, setStatus] = useState('尚未请求实时热点。点击刷新后才会联网。')
  const endpoint = (import.meta.env.VITE_HOTSPOTS_ENDPOINT as string | undefined) ?? ''
  const load = async () => { if (!endpoint) return setStatus('未配置公开热点 API/RSS 接口，未编造或补足新闻。'); setStatus('正在从公开来源请求…'); try { const result = await fetchHotspots(endpoint); setItems(result.slice(0, 10)); setStatus(`已获取 ${result.length} 条真实来源内容。`) } catch (error) { setStatus(error instanceof Error ? error.message : '热点请求失败') } }
  const share = async (item: Hotspot) => { if (navigator.share) await navigator.share({ title: item.title, text: item.summary, url: item.url }); else await navigator.clipboard?.writeText(item.url) }
  const chinese = settings.language === 'zh'
  return <><div className="module-toolbar"><span /><Button tone="primary" onClick={() => void load()} icon={<Icon name="hotspots" size={15} />}>刷新热点</Button></div><Card><div className="card-header"><div><p className="eyebrow">今日热点：{new Date().toISOString().slice(0, 10)} 整理</p><h2>{chinese ? '今日热点资讯' : "Today's hotspots"}</h2></div></div><div className="privacy-strip"><Icon name="lock" size={16} />仅此模块联网。聚焦公共事件、科技、社会民生；平台不可访问、需要登录或接口失败时只显示失败状态。</div><div className="notice" role="status">{status}</div>{items.length ? <div className="list">{items.map((item) => <div className="list-row" key={`${item.url}-${item.title}`}><div><strong>{item.title}</strong><p>{item.summary}</p><span className="source-tag">{item.category} · {item.source}</span></div><Button aria-label={`分享 ${item.title}`} icon={<Icon name="share" size={15} />} onClick={() => void share(item)} /></div>)}</div> : <div className="empty">暂时没有可展示的实时热点。</div>}</Card></>
}
