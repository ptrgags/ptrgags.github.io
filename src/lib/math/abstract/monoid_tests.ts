import { describe, it, expect } from 'vitest'
import type { Monoid } from './Monoid.ts'
import { semigroup_tests } from './semigroup_tests.ts'

export interface MonoidTestOptions<M> {
  match?: (a: M, b: M) => void
  label: string
  monoid: Monoid<M>
  associativity: {
    a: M
    b: M
    c: M
    abc: M
  }
  identity: {
    // any non-identity value
    a: M
  }
}

export function monoid_tests<M>(options: MonoidTestOptions<M>) {
  const monoid = options.monoid
  const default_match = (a: M, b: M) => expect(a).toEqual(b)
  const match = options.match ?? default_match

  // add semigroup tests
  semigroup_tests({
    ...options,
    semigroup: monoid,
  })

  describe(`Monoid for ${options.label}`, () => {
    it('identity() is the group identity', () => {
      const id = monoid.identity()
      const { a } = options.identity

      const id_a = monoid.mul(id, a)
      const a_id = monoid.mul(a, id)
      match(id_a, a_id)
      match(id_a, a)
    })
  })
}
