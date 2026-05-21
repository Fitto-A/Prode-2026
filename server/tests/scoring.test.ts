import { describe, it, expect } from 'vitest'
import { calculatePoints } from '../src/services/scoring'

describe('calculatePoints', () => {
  it('returns 5 for exact score', () => {
    expect(calculatePoints({ home: 2, away: 1 }, { home: 2, away: 1 })).toBe(5)
  })

  it('returns 5 for exact 0-0', () => {
    expect(calculatePoints({ home: 0, away: 0 }, { home: 0, away: 0 })).toBe(5)
  })

  it('returns 2 for correct result only (home win)', () => {
    expect(calculatePoints({ home: 1, away: 0 }, { home: 3, away: 1 })).toBe(2)
  })

  it('returns 2 for correct result only (draw)', () => {
    expect(calculatePoints({ home: 1, away: 1 }, { home: 2, away: 2 })).toBe(2)
  })

  it('returns 3 for correct result + correct home goals', () => {
    expect(calculatePoints({ home: 2, away: 0 }, { home: 2, away: 1 })).toBe(3)
  })

  it('returns 3 for correct result + correct away goals', () => {
    // Both home wins (correct result = +2), away goals match (= +1), home goals differ
    expect(calculatePoints({ home: 3, away: 1 }, { home: 2, away: 1 })).toBe(3)
  })

  it('returns 0 for wrong result', () => {
    // Away win predicted but home win actual, no matching goals
    expect(calculatePoints({ home: 0, away: 2 }, { home: 2, away: 1 })).toBe(0)
  })

  it('returns 1 for correct home goals but wrong result', () => {
    expect(calculatePoints({ home: 2, away: 3 }, { home: 2, away: 1 })).toBe(1)
  })

  it('returns 1 for correct away goals but wrong result', () => {
    expect(calculatePoints({ home: 0, away: 1 }, { home: 2, away: 1 })).toBe(1)
  })
})
