import { describe, it, expect } from 'vitest'
import { vector_space_tests } from '../../test-helpers/vector_space_tests.ts'
import { Direction3P, VS3P } from './Direction3P.ts'
import { Point3P } from './Point3P.ts'
import { Line3P } from './Line3P.ts'
import { Horizon3P } from './Horizon3P.ts'
import { vec3 } from '../vector/Vec3.ts'

describe('Direction3P', () => {
  describe('join', () => {
    it('with point creates line', () => {
      const start = new Point3P(0, 0, 1)
      const dir = new Direction3P(1, 0, 0)

      const result = dir.join(start)

      const expected = new Line3P(vec3(-1, 0, 0), vec3(0, 1, 0))
      expect(result).toBeLine3P(expected)
    })

    it('with another direction computes horizon with normal perpendicular to both', () => {
      const a = new Direction3P(1, 0, 0)
      const b = new Direction3P(0, 1, 0)

      const result = a.join(b)

      const expected = new Horizon3P(0, 0, -1)
      expect(result).toBeHorizon3P(expected)
    })
  })
})

// see interface definition
vector_space_tests({
  match_vectors: (a, b) => expect(a).toBeDirection3P(b),
  label: 'Direction3P',
  vector_space: VS3P,
  add_commutativity: [
    new Direction3P(3, -1, 1),
    new Direction3P(1, 2, 4),
    // expected sum
    new Direction3P(4, 1, 5),
  ],
  add_associativity: [
    new Direction3P(1, 2, 4),
    new Direction3P(-3, -4, -1),
    new Direction3P(10, 7, 2),
    // expected sum
    new Direction3P(8, 5, 5),
  ],
  add_identity: new Direction3P(-5, 7, -2),
  add_inverse: [new Direction3P(3, -4, 1), new Direction3P(-3, 4, -1)],
  sub: [new Direction3P(10, -10, 5), new Direction3P(2, 2, 10), new Direction3P(8, -12, -5)],
  scalar_associativity: [3, 5, new Direction3P(-6, 2, 1), new Direction3P(-90, 30, 15)],
  distributivity: [
    4,
    new Direction3P(3, -2, 1),
    new Direction3P(4, 7, 3),
    new Direction3P(28, 20, 16),
  ],
  scalar_identity: new Direction3P(-7, 11, 10),
  combo: [
    [1, 0.5, -3],
    [new Direction3P(1, 2, 1), new Direction3P(-3, 4, 1), new Direction3P(5, -6, -1)],
    new Direction3P(-15.5, 22, 4.5),
  ],
  sum: [
    [new Direction3P(1, 2, 3), new Direction3P(2, 3, 4), new Direction3P(3, 1, 5)],
    new Direction3P(6, 6, 12),
  ],
  centroid: [
    [new Direction3P(1, 2, -2), new Direction3P(2, 3, 2), new Direction3P(3, 1, 0)],
    new Direction3P(2, 2, 0),
  ],
  lerp: [
    [new Direction3P(-1, 0, -10), new Direction3P(3, 4, -6)],
    [new Direction3P(-5, -4, -14), new Direction3P(2, 3, -7), new Direction3P(7, 8, -2)],
  ],
})
