import { describe, expect, it } from 'vitest'
import { isValidEmail } from './email.ts'

describe('isValidEmail', () => {
  it('accepts valid emails including university domains', () => {
    expect(isValidEmail('juan@gmail.com')).toBe(true)
    expect(isValidEmail('2411020036@undc.edu.pe')).toBe(true)
  })

  it('rejects emails with double dots', () => {
    expect(isValidEmail('Maria@limail..com')).toBe(false)
    expect(isValidEmail('juan..dev@gmail.com')).toBe(false)
  })

  it('rejects leading or trailing dots in local part or domain', () => {
    expect(isValidEmail('.juan@gmail.com')).toBe(false)
    expect(isValidEmail('juan.@gmail.com')).toBe(false)
    expect(isValidEmail('juan@.gmail.com')).toBe(false)
    expect(isValidEmail('juan@gmail.com.')).toBe(false)
  })

  it('rejects invalid hyphens in domain labels', () => {
    expect(isValidEmail('juan@-gmail.com')).toBe(false)
    expect(isValidEmail('juan@gmail-.com')).toBe(false)
    expect(isValidEmail('juan@sub.-domain.com')).toBe(false)
    expect(isValidEmail('juan@sub.domain-.com')).toBe(false)
  })

  it('rejects TLDs shorter than 2 letters', () => {
    expect(isValidEmail('juan@gmail.c')).toBe(false)
    expect(isValidEmail('juan@undc.e')).toBe(false)
    expect(isValidEmail('juan@localhost')).toBe(false)
  })
})
