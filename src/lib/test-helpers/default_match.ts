import { expect } from 'vitest'

export function default_match<V>(actual: V, expected: V): void {
  expect(actual).toEqual(expected)
}
