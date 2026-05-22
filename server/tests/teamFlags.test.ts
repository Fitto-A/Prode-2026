import { describe, it, expect } from 'vitest'
import { getFlagUrl } from '../src/lib/teamFlags'

describe('getFlagUrl', () => {
  it('returns flagcdn URL for known teams', () => {
    expect(getFlagUrl('Argentina')).toBe('https://flagcdn.com/w40/ar.png')
    expect(getFlagUrl('Germany')).toBe('https://flagcdn.com/w40/de.png')
    expect(getFlagUrl('United States')).toBe('https://flagcdn.com/w40/us.png')
    expect(getFlagUrl('Brazil')).toBe('https://flagcdn.com/w40/br.png')
    expect(getFlagUrl('Morocco')).toBe('https://flagcdn.com/w40/ma.png')
    expect(getFlagUrl('Japan')).toBe('https://flagcdn.com/w40/jp.png')
  })

  it('returns empty string for unknown or empty teams', () => {
    expect(getFlagUrl('TBD')).toBe('')
    expect(getFlagUrl('')).toBe('')
    expect(getFlagUrl('Some Unknown Country')).toBe('')
  })
})
