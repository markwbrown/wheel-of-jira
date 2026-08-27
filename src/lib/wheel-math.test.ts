import { describe, expect, it } from 'vitest'
import {
  labelTier,
  midAngle,
  pickWinnerIndex,
  segmentColor,
  segmentPath,
  targetRotation,
  winnerFromRotation,
  WEDGE_COLORS,
} from './wheel-math'

describe('segmentPath', () => {
  it('produces a valid path for various counts', () => {
    for (const n of [2, 3, 8, 37, 100]) {
      for (let i = 0; i < n; i++) {
        const d = segmentPath(i, n)
        expect(d).toMatch(/^M 250 250 L .+ A 228 228 0 [01] 1 .+ Z$/)
      }
    }
  })
})

describe('segmentColor', () => {
  it('adjacent first and last wedges never share a color', () => {
    for (let n = 2; n <= 40; n++) {
      expect(segmentColor(n - 1, n)).not.toBe(segmentColor(0, n))
    }
  })

  it('cycles the palette', () => {
    expect(segmentColor(0, 16)).toBe(WEDGE_COLORS[0])
    expect(segmentColor(8, 16)).toBe(WEDGE_COLORS[0])
  })
})

describe('winner rotation round-trip', () => {
  it('decoding targetRotation always yields the chosen winner', () => {
    for (const n of [1, 2, 3, 7, 24, 61, 137]) {
      for (let trial = 0; trial < 50; trial++) {
        const winner = pickWinnerIndex(n)
        const start = Math.random() * 100_000
        const rotation = targetRotation(start, winner, n)
        expect(rotation).toBeGreaterThan(start)
        expect(winnerFromRotation(rotation, n)).toBe(winner)
      }
    }
  })

  it('rotation is monotonically increasing across consecutive spins', () => {
    let rotation = 0
    for (let i = 0; i < 20; i++) {
      const next = targetRotation(rotation, pickWinnerIndex(12), 12)
      expect(next).toBeGreaterThan(rotation + 360 * 4)
      rotation = next
    }
  })
})

describe('midAngle / labelTier', () => {
  it('centers segments', () => {
    expect(midAngle(0, 4)).toBe(45)
    expect(midAngle(3, 4)).toBe(315)
  })

  it('tiers labels by count', () => {
    expect(labelTier(10)).toBe('full')
    expect(labelTier(40)).toBe('key')
    expect(labelTier(80)).toBe('none')
  })
})
