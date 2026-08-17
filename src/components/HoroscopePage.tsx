import { useEffect, useState } from 'react'
import { Button } from './Button'
import { Card } from './Card'
import { Icon } from './Icons'
import type { AppSettings } from '../domain/product'
import { fetchHoroscope, type Horoscope } from '../services/network'

function zodiacFromBirthDate(value: string) {
  const [, monthText, dayText] = value.split('-')
  const month = Number(monthText)
  const day = Number(dayText)
  if (!month || !day) return undefined
  const edge = [20, 19, 21, 20, 21, 22, 23, 23, 23, 24, 23, 22]
  const signs = ['摩羯座', '水瓶座', '双鱼座', '白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座']
  return day < edge[month - 1] ? signs[month - 1] : signs[month]
}

export function HoroscopePage({ settings, embedded = false }: { settings: AppSettings; embedded?: boolean }) {
  const [sign, setSign] = useState('白羊座'); const [birthDate, setBirthDate] = useState(''); const [result, setResult] = useState<Horoscope>(); const [status, setStatus] = useState('点击查询后才会联网。'); const endpoint = (import.meta.env.VITE_HOROSCOPE_ENDPOINT as string | undefined) ?? ''; const chinese = settings.language === 'zh'
  useEffect(() => { const matched = zodiacFromBirthDate(birthDate); if (matched) setSign(matched) }, [birthDate])
  const load = async () => { if (!endpoint) return setStatus('未配置星座运势接口。'); setStatus('正在请求公开来源…'); try { const list = await fetchHoroscope(endpoint); setResult(list.find((item) => item.sign === sign) ?? list[0]); setStatus('已获取公开来源内容。') } catch (error) { setStatus(error instanceof Error ? error.message : '运势请求失败') } }
  const content = <><div className="card-header"><div className="card-title"><Icon name="mood" size={20} /><h2>{chinese ? '星座运势' : 'Horoscope'}</h2></div><span className="source-tag">仅供娱乐参考</span></div><div className="grid grid-2"><div className="field"><label htmlFor="birth-date">出生日期</label><input id="birth-date" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} /></div><div className="field"><label htmlFor="horoscope-sign">星座</label><select id="horoscope-sign" value={sign} onChange={(event) => setSign(event.target.value)}>{['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'].map((item) => <option key={item}>{item}</option>)}</select><small className="field-hint">已根据生日自动匹配，也可以手动修改。</small></div></div><div className="horoscope-actions"><Button tone="primary" onClick={() => void load()}>查询运势</Button><span>{status}</span></div>{result && <div className="horoscope-result"><h3>{result.sign} · {result.date}</h3><p>{result.text}</p><p className="muted">来源：{result.source} · {result.disclaimer}</p></div>}</>
  return embedded ? <section className="simple-game-panel horoscope-panel">{content}</section> : <Card>{content}</Card>
}
