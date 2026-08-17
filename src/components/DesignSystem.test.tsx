import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from './Button'
import { Icon } from './Icons'

describe('design system primitives', () => {
  it('renders accessible SVG icon buttons without emoji', () => {
    render(<Button icon={<Icon name="home" data-testid="home-icon" />} aria-label="打开首页" />)
    expect(screen.getByRole('button', { name: '打开首页' })).toBeInTheDocument()
    expect(screen.getByTestId('home-icon').tagName.toLowerCase()).toBe('svg')
  })

  it('keeps primary action text inside a stable button element', () => {
    render(<Button tone="primary">完成签到</Button>)
    expect(screen.getByRole('button', { name: '完成签到' })).toHaveClass('button-primary')
  })
})
