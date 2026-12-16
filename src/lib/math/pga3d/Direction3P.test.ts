import { describe, it, expect } from 'vitest'
import { vector_space_tests } from '../../test-helpers/vector_space_tests.ts'
import { dir3, Direction3P, VS3P } from './Direction3P.ts'
import { point3 } from './Point3P.ts'
import { Plane3P } from './Plane3P.ts'

describe('Direction3P', () => {
  describe('join', () => {
    it('with point creates line', () => {
      const start = point3(0, 0, 1)
      const dir = dir3(1, 0, 0)

      const result = dir.join(start)

      const expected = Plane3P.ZX_PLANE.meet(new Plane3P(0, 0, 1, 1))
      expect(result).toBePlane3P(expected)
    })
  })
})

// see interface definition
vector_space_tests({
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
    new Direction3P(-15.5, 22, -1.5),
  ],
  sum: [
    [new Direction3P(1, 2, 3), new Direction3P(2, 3, 4), new Direction3P(3, 1, 5)],
    new Direction3P(6, 6, 12),
  ],
  centroid: [
    [new Direction3P(1, 2, -2), new Direction3P(2, 3, 2), new Direction3P(3, 1, 0)],
    new Direction3P(2, 2, 0),
  ],
})
