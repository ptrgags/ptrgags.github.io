import { describe, it } from 'vitest'
import type { Field } from './Field.ts'
import { group_tests, type CommutativeGroupOptions } from './group_tests.ts'
import { default_match } from '../../test-helpers/default_match.ts'

interface FieldTestOptions<F> {
  match?: (a: F, b: F) => void
  label: string
  field: Field<F>
  // (R, +, 0) is an abelian (commutative group). So the options are mostly
  // the same, but no need to repeat the top-level properties
  add: Omit<CommutativeGroupOptions<F>, 'group' | 'label' | 'match'>
  // (R - {0}, *, 1) is a monoid. Again, omit the top-level properties
  mul: Omit<CommutativeGroupOptions<F>, 'group' | 'label' | 'match'>
  distributivity: {
    a: F
    b: F
    c: F
    // expected_value of a(b + c) = ab + ac = (b + c)a
    ab_plus_ac: F
  }
}

export function field_tests<F>(options: FieldTestOptions<F>) {
  const field = options.field
  const match = options.match ?? default_match<F>

  // (R, +) is a commutative
  group_tests({
    ...options.add,
    label: `(${options.label}, +)`,
    match,
    group: field.add_group,
  })

  // (R - {0}, *, 1) is also a commutative group
  group_tests({
    ...options.mul,
    label: `(${options.label} - {0}, *)`,
    group: field.mul_group,
  })

  describe(`Field for ${options.label}`, () => {
    it('multiplication distributes over addition', () => {
      const { a, b, c, ab_plus_ac } = options.distributivity

      // compute a(b + c) and (b + c)a
      const b_plus_c = field.add(b, c)
      const a_bc = field.mul(a, b_plus_c)
      const bc_a = field.mul(b_plus_c, a)

      // compute ab + ac and ba + ca
      const left_distrib = field.add(field.mul(a, b), field.mul(a, c))
      const right_distrib = field.add(field.mul(b, a), field.mul(c, a))

      // All 4 of these should be equal to ab_plus_ac
      match(a_bc, ab_plus_ac)
      match(bc_a, ab_plus_ac)
      match(left_distrib, ab_plus_ac)
      match(right_distrib, ab_plus_ac)
    })
  })
}
