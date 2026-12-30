import type { MatcherResult, MatcherState } from 'vitest'
import { custom_equality_matcher } from './matchermaking'
import { Complex } from '../math/complex/Complex'
import { diff_float_property } from './diff_properties'

export function diff_complex(
  diffs: string[],
  received: unknown,
  expected: unknown,
  label?: string,
): string[] {
  if (!(received instanceof Complex)) {
    diffs.push(`received is not a Complex object: ${received}`)
    return diffs
  }

  diffs.push(`${received} | ${expected}`)

  const prefix = label ? `${label}: ` : ''
  diff_float_property(diffs, received, expected, 'real', `${prefix}real`)
  diff_float_property(diffs, received, expected, 'imag', `${prefix}imag`)

  return diffs
}

export const COMPLEX_MATCHERS = {
  toBeComplex(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Complex, diff_complex, received, expected)
  },
}
