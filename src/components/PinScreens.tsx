import { useState } from 'react'
import { Button } from './Button'
import { Card } from './Card'
import { Icon } from './Icons'
import { APP_NAME, APP_SUBTITLE } from '../domain/product'
import { isValidPin } from '../domain/validation'

export function PinSetup({ copy, onComplete }: { copy: { title: string; hint: string; pin: string; confirm: string; enter: string; mismatch: string; invalid: string }; onComplete: (pin: string) => Promise<void> }) {
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!isValidPin(pin)) return setError(copy.invalid)
    if (pin !== confirm) return setError(copy.mismatch)
    await onComplete(pin)
  }
  return <div className="lock-screen"><Card className="lock-card"><div className="brand"><span className="brand-mark"><Icon name="quote" size={20} /></span><span><strong>{APP_NAME}</strong><small>{APP_SUBTITLE}</small></span></div><div className="page-heading" style={{ marginTop: 28 }}><div><h1>{copy.title}</h1><p className="subheading">{copy.hint}</p></div></div>{error && <div className="notice" role="alert">{error}</div>}<form onSubmit={submit}><div className="field"><label htmlFor="setup-pin">{copy.pin}</label><input id="setup-pin" className="pin-input" inputMode="numeric" maxLength={6} type="password" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} /></div><div className="field"><label htmlFor="setup-confirm">{copy.confirm}</label><input id="setup-confirm" className="pin-input" inputMode="numeric" maxLength={6} type="password" value={confirm} onChange={(event) => setConfirm(event.target.value.replace(/\D/g, ''))} /></div><Button tone="primary" type="submit" className="full-width">{copy.enter}</Button></form></Card></div>
}

export function PinLock({ copy, onUnlock }: { copy: { title: string; hint: string; pin: string; unlock: string; wrong: string; blocked: string }; onUnlock: (pin: string) => Promise<void> }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: React.FormEvent) => { event.preventDefault(); try { await onUnlock(pin); setError('') } catch (reason) { setError(reason instanceof Error ? reason.message : copy.wrong) } }
  return <div className="lock-screen"><Card className="lock-card"><div className="brand"><span className="brand-mark"><Icon name="lock" size={20} /></span><span><strong>{APP_NAME}</strong><small>{APP_SUBTITLE}</small></span></div><div className="page-heading" style={{ marginTop: 28 }}><div><h1>{copy.title}</h1><p className="subheading">{copy.hint}</p></div></div>{error && <div className="notice" role="alert">{error}</div>}<form onSubmit={submit}><div className="field"><label htmlFor="unlock-pin">{copy.pin}</label><input id="unlock-pin" className="pin-input" inputMode="numeric" maxLength={6} autoFocus type="password" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} /></div><Button tone="primary" type="submit" className="full-width" icon={<Icon name="lock" size={16} />}>{copy.unlock}</Button></form></Card></div>
}
