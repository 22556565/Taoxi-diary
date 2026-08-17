import { autoLockMs, isValidPin } from '../domain/validation'

const encoder = new TextEncoder()

export async function hashPin(pin: string): Promise<string> {
  if (!isValidPin(pin)) throw new Error('PIN 必须为 4 位或 6 位数字')
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(pin))
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, '0')).join('')
}

export async function verifyPin(pin: string, hash: string) {
  return (await hashPin(pin)) === hash
}

export type LockState = { locked: boolean; failedAttempts: number; blockedUntil?: number; lastActivityAt: number }

export class PinGuard {
  private state: LockState
  private readonly lockMinutes: number

  constructor(lockMinutes = 30, state?: Partial<LockState>) {
    this.lockMinutes = lockMinutes
    this.state = { locked: true, failedAttempts: 0, lastActivityAt: Date.now(), ...state }
  }

  get snapshot() { return { ...this.state } }

  isAutoLocked(now = Date.now()) {
    return now - this.state.lastActivityAt >= autoLockMs(this.lockMinutes)
  }

  canAttempt(now = Date.now()) { return !this.state.blockedUntil || now >= this.state.blockedUntil }

  recordFailure(now = Date.now()) {
    const failedAttempts = this.state.failedAttempts + 1
    this.state = { ...this.state, failedAttempts, blockedUntil: failedAttempts >= 5 ? now + 60_000 : undefined }
    return this.snapshot
  }

  unlock(now = Date.now()) {
    this.state = { locked: false, failedAttempts: 0, lastActivityAt: now }
    return this.snapshot
  }

  touch(now = Date.now()) {
    if (!this.state.locked) this.state = { ...this.state, lastActivityAt: now }
    return this.snapshot
  }

  lock() { this.state = { ...this.state, locked: true }; return this.snapshot }

  shouldLock(now = Date.now()) {
    if (!this.state.locked && this.isAutoLocked(now)) this.lock()
    return this.state.locked
  }
}

export async function requirePin(pin: string, expectedHash: string, guard: PinGuard, now = Date.now()) {
  if (!guard.canAttempt(now)) throw new Error('尝试次数过多，请稍后再试')
  if (await verifyPin(pin, expectedHash)) { guard.unlock(now); return true }
  guard.recordFailure(now)
  throw new Error('PIN 不正确')
}
