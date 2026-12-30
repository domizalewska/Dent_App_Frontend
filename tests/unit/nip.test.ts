import { describe, expect, it } from 'vitest'
import { isValidNip, nipSchema } from '~/utils/nip'

describe('isValidNip', () => {
  it('accepts NIP numbers with a correct checksum', () => {
    expect(isValidNip('1111111111')).toBe(true)
    expect(isValidNip('5260250274')).toBe(true)
  })

  it('rejects a wrong checksum, wrong length and separators', () => {
    expect(isValidNip('1234567890')).toBe(false)
    expect(isValidNip('526025027')).toBe(false)
    expect(isValidNip('526-025-02-74')).toBe(false)
  })
})

describe('nipSchema', () => {
  it('returns a Polish message for an invalid checksum', () => {
    const result = nipSchema.safeParse('1234567890')
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('Nieprawidłowy NIP (suma kontrolna)')
  })
})
