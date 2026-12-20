import { describe, it, expect } from 'vitest'
import { Plane3P } from './Plane3P.ts'
import { Line3P } from './Line3P.ts'
import { Horizon3P } from './Horizon3P.ts'
import { vec3 } from '../vector/Vec3.ts'

describe('Plane3P', () => {
  describe('meet', () => {
    it('with plane computes line of intersection', () => {
      const cube_x = new Plane3P(1, 0, 0, 1)
      const cube_y = new Plane3P(0, 1, 0, 1)

      const result = cube_x.meet(cube_y)

      const expected = new Line3P(vec3(0, 0, 1), vec3(-1, 1, 0))
      expect(result).toBeLine3P(expected)
    })

    it('with parallel plane computes line at infinity', () => {
      const cube_pos_x = new Plane3P(1, 0, 0, 1)
      const cube_neg_x = new Plane3P(-1, 0, 0, 1)

      const result = cube_pos_x.meet(cube_neg_x)

      const expected = new Horizon3P(-2, 0, 0)
      expect(result).toBeHorizon3P(expected)
    })
  })
})
