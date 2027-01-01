import { default_match } from '../../test-helpers/default_match.ts'
import { group_tests, type CommutativeGroupOptions } from './group_tests.ts'
import { monoid_tests, type MonoidTestOptions } from './monoid_tests.ts'
import type { Ring } from './Ring.ts'
import { describe, it } from 'vitest'

interface RingTestOptions<R> {
  match?: (a: R, b: R) => void
  label: string
  ring: Ring<R>
  // (R, +, 0) is an abelian (commutative group). So the options are mostly
  // the same, but no need to repeat the top-level properties
  add: Omit<CommutativeGroupOptions<R>, 'group' | 'label' | 'match'>
  // (R - {0}, *, 1) is a monoid. Again, omit the top-level properties
  mul: Omit<MonoidTestOptions<R>, 'monoid' | 'label' | 'match'>
  distributivity: {
    a: R
    b: R
    c: R
    // expected_value of a(b + c) = ab + ac
    ab_plus_ac: R
    // expected_value of (b + c)a = ba + ca
    ba_plus_ca: R
  }
  commutator: {
    a: R
    b: R
    // ab - ba
    commutator: R
  }
}

export function ring_tests<R>(options: RingTestOptions<R>) {
  const ring = options.ring
  const match = options.match ?? default_match<R>

  // (R, +, 0) is an Abelian group
  group_tests({
    ...options.add,
    label: `(${options.label}, +)`,
    match: options.match,
    group: ring.add_group,
  })

  // (R - {0}, *, 1) is a monoid (not necessarily commutative)
  monoid_tests({
    ...options.mul,
    label: `(${options.label} - {0}, *)`,
    match: options.match,
    monoid: ring.mul_monoid,
  })

  describe(`Ring for ${options.label}`, () => {
    it('left multiplication distributes over addition', () => {
      const { a, b, c, ab_plus_ac } = options.distributivity

      // compute a(b + c)
      const b_plus_c = ring.add(b, c)
      const a_bc = ring.mul(a, b_plus_c)

      // compute ab + ac
      const left_distrib = ring.add(ring.mul(a, b), ring.mul(a, c))

      match(a_bc, left_distrib)
      match(a_bc, ab_plus_ac)
    })

    it('right multiplication distributes over addition', () => {
      const { a, b, c, ba_plus_ca: ba_plus_bc } = options.distributivity

      // compute (b + c)a
      const b_plus_c = ring.add(b, c)
      const bc_a = ring.mul(b_plus_c, a)

      // compute ba + ca
      const right_distrib = ring.add(ring.mul(b, a), ring.mul(c, a))

      match(bc_a, right_distrib)
      match(bc_a, ba_plus_bc)
    })

    it('commutator computes ab-ba', () => {
      const { a, b, commutator } = options.commutator

      const result = ring.commutator(a, b)

      match(result, commutator)
    })
  })
}
