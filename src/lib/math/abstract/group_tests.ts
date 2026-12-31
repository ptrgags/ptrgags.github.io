import { describe, it } from 'vitest'
import type { Group } from './Group.ts'
import { monoid_tests } from './monoid_tests.ts'
import { default_match } from '../../test-helpers/default_match.ts'

// all groups will go through these tests
interface BaseOptions<G> {
  match?: (a: G, b: G) => void
  label: string
  group: Group<G>
  associativity: {
    a: G
    b: G
    c: G
    abc: G
  }
  identity: {
    // any non-identity value
    a: G
  }
  inverse: {
    a: G
    inverse: G
  }
  inv_product: {
    a: G
    b: G
    // expected value of (ab)^-1, not ab^-1
    inv_product: G
  }
  diff: {
    a: G
    b: G
    diff: G
  }
}

// Additional tests for non-commutative groups
export interface NonCommutativeGroupOptions<G> extends BaseOptions<G> {
  sandwich: {
    a: G
    b: G
    sandwich: G
  }
  commutator: {
    a: G
    b: G
    commutator: G
  }
}

export interface CommutativeGroupOptions<G> extends BaseOptions<G> {
  // For abelian groups, ab = ba
  // this data will also be used to check that:
  // - a sandwich b = b
  // - aba^-1b^-1 = identity
  commutativity: {
    a: G
    b: G
    ab: G
  }
}

function basic_tests<G>(group: Group<G>, match: (a: G, b: G) => void, options: BaseOptions<G>) {
  describe(`Group for ${options.label}`, () => {
    it('inv() computes the inverse of an element', () => {
      const { a, inverse } = options.inverse

      const result = group.inv(a)

      match(result, inverse)
    })

    it('inv() obeys inverse law', () => {
      const { a } = options.inverse

      const result = group.inv(a)
      const g_inv = group.mul(a, result)
      const inv_g = group.mul(result, a)

      // check that aa^-1 = I = a^-1a
      match(g_inv, inv_g)
      match(g_inv, group.identity())
    })

    it('inv() of product is the reversed inverse of parts', () => {
      const { a, b, inv_product } = options.inv_product

      const b_inv_a_inv = group.mul(group.inv(b), group.inv(a))
      const ab_inv = group.inv(group.mul(a, b))

      match(b_inv_a_inv, ab_inv)
      match(ab_inv, inv_product)
    })

    it('diff() returns ab^-1', () => {
      const { a, b, diff } = options.diff

      const result = group.diff(a, b)

      match(result, diff)
    })
  })
}

function non_commutative_tests<G>(
  group: Group<G>,
  match: (a: G, b: G) => void,
  options: NonCommutativeGroupOptions<G>,
) {
  describe(`Commutative Group for ${options.label}`, () => {
    it('sandwich() returns aba^-1', () => {
      const { a, b, sandwich } = options.sandwich

      const result = group.sandwich(a, b)
      match(result, sandwich)
    })

    it('commutator() returns aba^-1b^-1', () => {
      const { a, b, commutator } = options.commutator

      const result = group.commutator(a, b)

      match(result, commutator)
    })
  })
}

function commutative_tests<G>(
  group: Group<G>,
  match: (a: G, b: G) => void,
  options: CommutativeGroupOptions<G>,
) {
  describe(`Abelian Group for ${options.label}`, () => {
    const { a, b, ab: expected_ab } = options.commutativity

    it('obeys commutativity law', () => {
      const ab = group.mul(a, b)
      const ba = group.mul(b, a)

      match(ab, ba)
      match(ab, expected_ab)
    })

    it('sandwich product returns filling', () => {
      const sandwich = group.sandwich(a, b)

      // because we have commutativity, this simplifies to
      // aba^-1 = baa^-1 = b
      match(sandwich, b)
    })

    it('commutator returns identity', () => {
      const result = group.commutator(a, b)

      match(result, group.identity())
    })
  })
}

export function group_tests<G>(
  options: CommutativeGroupOptions<G> | NonCommutativeGroupOptions<G>,
) {
  const group = options.group
  const match = options.match ?? default_match<G>

  // Always run the monoid tests
  monoid_tests({
    ...options,
    monoid: group,
  })

  // always run the basic tests
  basic_tests(group, match, options)

  // Abelian (commutative) groups behave a little differently, so there
  // are different sets of tests
  if ('commutativity' in options) {
    commutative_tests(group, match, options)
  } else {
    non_commutative_tests(group, match, options)
  }
}
