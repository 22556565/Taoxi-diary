import { describe, expect, it } from 'vitest'
import { createMines, focusStateAfter, scoreMbti } from './energy'

describe('energy rules', () => {
  it('scores the four MBTI dimensions', () => {
    expect(scoreMbti([{ dimension: 'EI', side: 'first' }, { dimension: 'SN', side: 'second' }, { dimension: 'TF', side: 'first' }, { dimension: 'JP', side: 'second' }])).toBe('ENTP')
  })
  it('keeps the first minesweeper cell safe and within board bounds', () => {
    let next = 1
    const mines = createMines(8, 10, 0, () => (next++ / 64))
    expect(mines.has(0)).toBe(false)
    expect([...mines].every((index) => index >= 0 && index < 64)).toBe(true)
  })
  it('transitions focus timer predictably', () => {
    expect(focusStateAfter('idle', 'start', 150)).toEqual({ state: 'running', remaining: 150 })
    expect(focusStateAfter('running', 'tick', 1)).toEqual({ state: 'done', remaining: 0 })
    expect(focusStateAfter('running', 'reset', 80)).toEqual({ state: 'idle', remaining: 1500 })
  })
})
