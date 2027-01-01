import { describe, it } from 'vitest'
import type { Semigroup } from './Semigroup.ts'
import { default_match } from '../../test-helpers/default_match.ts'

export interface SemigroupTestOptions<S> {
  match?: (a: S, b: S) => void
  label: string
  semigroup: Semigroup<S>
  associativity: {
    a: S
    b: S
    c: S
    abc: S
  }
}

export function semigroup_tests<S>(options: SemigroupTestOptions<S>) {
  const semi = options.semigroup
  const match = options.match ?? default_match<S>

  describe(`Semigroup for ${options.label}`, () => {
    it('mul() is associative', () => {
      const { a, b, c, abc } = options.associativity

      const ab_c = semi.mul(semi.mul(a, b), c)
      const a_bc = semi.mul(a, semi.mul(b, c))
      match(ab_c, a_bc)
      match(ab_c, abc)
    })
  })
}
