import { describe, expect, it } from 'vitest'
import { sameFileIdentity } from './app-bundle.js'

describe('AppBundle output file identity', () => {
  const input = { dev: 2n, ino: 9_007_199_254_740_992n }

  it('recognizes equal identities from independently resolved files', () => {
    expect(sameFileIdentity(input, { ...input })).toBe(true)
  })

  it('distinguishes devices and adjacent large inode numbers', () => {
    expect(sameFileIdentity(input, { ...input, dev: 3n })).toBe(false)
    expect(sameFileIdentity(input, { ...input, ino: input.ino + 1n })).toBe(false)
  })
})
