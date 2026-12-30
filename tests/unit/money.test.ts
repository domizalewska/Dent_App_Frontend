import { describe, expect, it } from 'vitest'
import { formatGrosze, groszeToPln, plnToGrosze } from '~/utils/money'

describe('money', () => {
  it('converts between złoty and grosze without float drift', () => {
    expect(plnToGrosze(0.1 + 0.2)).toBe(30)
    expect(plnToGrosze(150.55)).toBe(15055)
    expect(groszeToPln(15055)).toBe(150.55)
  })

  it('formats negative correction amounts', () => {
    expect(formatGrosze(-5000).replace(/\s/g, ' ')).toBe('-50,00 zł')
    expect(formatGrosze(null).replace(/\s/g, ' ')).toBe('0,00 zł')
  })
})
