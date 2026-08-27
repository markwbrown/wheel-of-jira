import { describe, expect, it } from 'vitest'
import { spinProgress } from './sound'

describe('spinProgress', () => {
  it('is clamped at the endpoints', () => {
    expect(spinProgress(0)).toBe(0)
    expect(spinProgress(1)).toBe(1)
    expect(spinProgress(-1)).toBe(0)
    expect(spinProgress(2)).toBe(1)
  })

  it('is monotonically non-decreasing', () => {
    let prev = 0
    for (let i = 0; i <= 100; i++) {
      const p = spinProgress(i / 100)
      expect(p).toBeGreaterThanOrEqual(prev)
      prev = p
    }
  })

  it('decelerates: the first half covers most of the rotation', () => {
    expect(spinProgress(0.5)).toBeGreaterThan(0.8)
  })
})
