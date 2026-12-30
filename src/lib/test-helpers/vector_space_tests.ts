import { describe, it, expect } from 'vitest'
import type { VectorSpace } from '../math/vector/VectorSpace.ts'

export interface VectorTestOptions<V> {
  // If the default expect(actual).toEqual(expected) won't work for type
  // V, you can override it here.
  match_vectors?: (actual: V, expected: V) => void
  label: string
  vector_space: VectorSpace<V>
  // (a, b, expected_sum)
  add_commutativity: [V, V, V]
  // (a, b, c, expected_sum)
  add_associativity: [V, V, V, V]
  // Vector to use for additive identity
  add_identity: V
  // (v, expected_neg)
  add_inverse: [V, V]
  // (a, b, expected_diff)
  sub: [V, V, V]
  // (r, s, v, expected)
  scalar_associativity: [number, number, V, V]
  // (r, a, b, expected)
  distributivity: [number, V, V, V]
  // Vector to use for scalar identity
  scalar_identity: V
  // (weights, vectors, expected_sum)
  combo: [[number, number, number], [V, V, V], V]
  // (vectors, expected_sum)
  sum: [V[], V]
  // (vectors, expected_centroid)
  centroid: [V[], V]
  // several tests here
  // (a, b, lerp(-1), lerp(3/4), lerp(2))
  lerp: [[V, V], [V, V, V]]
}

function default_match<V>(actual: V, expected: V): void {
  return expect(actual).toEqual(expected)
}

/**
 * Set up vector space tests for a specific type following the VS axioms
 * @see {@link https://mathworld.wolfram.com/VectorSpace.html | Worlfram MathWorld: VectorSpace}
 * @param options data for test cases
 */
export function vector_space_tests<V>(options: VectorTestOptions<V>) {
  const vs = options.vector_space
  const match = options.match_vectors ?? default_match<V>

  describe(`Vector Space for ${options.label}`, () => {
    it('addition is commutative', () => {
      const [a, b, expected_sum] = options.add_commutativity

      const ab = vs.add(a, b)
      const ba = vs.add(b, a)

      match(ab, ba)
      match(ab, expected_sum)
    })

    it('addition is associative', () => {
      const [a, b, c, expected_sum] = options.add_associativity

      const ab_c = vs.add(vs.add(a, b), c)
      const a_bc = vs.add(a, vs.add(b, c))

      match(ab_c, a_bc)
      match(ab_c, expected_sum)
    })

    it('zero() is the additive identity', () => {
      const zero = vs.zero()
      const a = options.add_identity

      const result = vs.add(zero, a)

      match(result, a)
    })

    it('neg() returns additive inverse', () => {
      const [a, expected_neg] = options.add_inverse

      const result = vs.neg(a)

      match(result, expected_neg)
    })

    it('neg() returns additive inverse', () => {
      const [a] = options.add_inverse

      const result = vs.neg(a)
      const sum = vs.add(a, result)

      // a + (-a) = 0
      match(sum, vs.zero())
    })

    it('sub is the same as adding neg', () => {
      const [a, b, expected_diff] = options.sub

      const result_sub = vs.sub(a, b)
      const result_a_neg_b = vs.add(a, vs.neg(b))

      match(result_sub, result_a_neg_b)
      match(result_sub, expected_diff)
    })

    it('scalar multiplication is associative', () => {
      const [r, s, v, expected] = options.scalar_associativity

      const r_sv = vs.scale(r, vs.scale(s, v))
      const rs_v = vs.scale(r * s, v)

      match(r_sv, rs_v)
      match(r_sv, expected)
    })

    it('scalar multiplciation distributes over addition', () => {
      const [r, a, b, expected_sum] = options.distributivity

      const r_ab = vs.scale(r, vs.add(a, b))
      const ra_rb = vs.add(vs.scale(r, a), vs.scale(r, b))

      match(r_ab, ra_rb)
      match(r_ab, expected_sum)
    })

    it('1 is the scalar identity', () => {
      const v = options.scalar_identity

      const result = vs.scale(1, v)

      match(result, v)
    })

    it('combo computes a linear combination', () => {
      const [weights, vectors, expected_sum] = options.combo

      const result = vs.combo(weights, vectors)

      match(result, expected_sum)
    })

    it('sum() adds vectors', () => {
      const [vectors, expected_sum] = options.sum

      const result = vs.sum(vectors)

      match(result, expected_sum)
    })

    it('centroid() computes centroid', () => {
      const [vectors, expected_centroid] = options.centroid

      const result = vs.centroid(vectors)

      match(result, expected_centroid)
    })

    describe('lerp', () => {
      // data includes values for tests with t = [-1, 0, 3/4, 1, 2]
      const [[a, b], [neg_1, three_quarters, two]] = options.lerp

      it('with t negative extrapolates', () => {
        const result = vs.lerp(a, b, -1.0)

        match(result, neg_1)
      })

      it('with t zero returns first point', () => {
        const result = vs.lerp(a, b, 0.0)

        match(result, a)
      })

      it('with t in between interpolates', () => {
        const result = vs.lerp(a, b, 0.75)

        match(result, three_quarters)
      })

      it('with t one returns second point', () => {
        const result = vs.lerp(a, b, 1.0)

        match(result, b)
      })

      it('with t out of bounds extrapolates', () => {
        const result = vs.lerp(a, b, 2)

        match(result, two)
      })
    })
  })
}
