import { describe, it, expect } from 'vitest'
import type { Group } from '../math/Group'
import { default_match } from './default_match.ts'

/**
 * @deprecated
 */
export interface GroupTestOptions<G> {
  // If the default expect(actual).toEqual(expected) won't work, override it here
  match?: (actual: G, expected: G) => void
  label: string
  group: Group<G>
  associativity: [G, G, G, G]
  identity_law: G
  // (g, expected_inv)
  inverse: [G, G]
  // (a, b, expected_ab_inv)
  inv_product: [G, G, G]
  // (a, b, expected_product)
  abelian?: [G, G, G]
  // (a, b, expected_diff)
  diff: [G, G, G]
  // (a, b, expected_sandwich)
  sandwich: [G, G, G]
  // (a, b, expected_commutator)
  commutator: [G, G, G]
}

/**
 * @deprecated see version in math/abstract/
 * @param options
 */
export function group_tests<G>(options: GroupTestOptions<G>) {
  const group = options.group
  const match = options.match ?? default_match<G>

  describe(`Group for ${options.label}`, () => {
    it('mul() is associative', () => {
      const [a, b, c, expected] = options.associativity

      const ab_c = group.mul(group.mul(a, b), c)
      const a_bc = group.mul(a, group.mul(b, c))

      match(ab_c, a_bc)
      match(ab_c, expected)
    })

    it('identity() is the group identity', () => {
      const id = group.identity()
      const g = options.identity_law

      const id_g = group.mul(id, g)
      const g_id = group.mul(g, id)
      match(id_g, g_id)
      match(id_g, g)
    })

    it('inv() computes the inverse of an element', () => {
      const [g, expected] = options.inverse

      const result = group.inv(g)

      match(result, expected)
    })

    it('inv() obeys inverse law', () => {
      const [g] = options.inverse

      const result = group.inv(g)
      const g_inv = group.mul(g, result)
      const inv_g = group.mul(result, g)

      // check that gg^-1 = I = g^-1g
      match(g_inv, inv_g)
      match(g_inv, group.identity())
    })

    it('inv() of product is the reversed inverse of parts', () => {
      const [a, b, expected] = options.inv_product

      const b_inv_a_inv = group.mul(group.inv(b), group.inv(a))
      const ab_inv = group.inv(group.mul(a, b))

      match(b_inv_a_inv, ab_inv)
      match(ab_inv, expected)
    })

    it('diff() returns ab^-1', () => {
      const [a, b, expected] = options.diff

      const result = group.diff(a, b)

      match(result, expected)
    })

    it('sandwich() returns aba^-1', () => {
      const [a, b, expected] = options.sandwich

      const result = group.sandwich(a, b)

      match(result, expected)
    })

    it('commutator() returns aba^-1b^-1', () => {
      const [a, b, expected] = options.commutator

      const result = group.commutator(a, b)

      match(result, expected)
    })

    if (options.abelian) {
      const [a, b, expected] = options.abelian
      it('obeys commutativity law', () => {
        const ab = group.mul(a, b)
        const ba = group.mul(b, a)

        match(ab, ba)
        match(ab, expected)
      })
    }
  })
}
