import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PinSetup } from './PinScreens'
import { reminderCapability } from '../domain/reminders'

describe('startup shell', () => {
  it('offers a PIN setup form with numeric-only inputs', () => {
    render(<PinSetup copy={{ title: '设置', hint: '说明', pin: 'PIN', confirm: '确认', enter: '进入', mismatch: '不一致', invalid: '无效' }} onComplete={async () => undefined} />)
    expect(screen.getByRole('heading', { name: '设置' })).toBeInTheDocument()
    expect(screen.getByLabelText('PIN')).toHaveAttribute('inputmode', 'numeric')
    expect(screen.getByLabelText('确认')).toHaveAttribute('maxlength', '6')
  })

  it('keeps the future Android notification boundary explicit', () => {
    expect(reminderCapability().nativeAndroid).toBe(false)
  })
})
