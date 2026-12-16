import { describe, it, expect } from 'vitest'
import { Plane3P } from './Plane3P.ts'
import { Line3P } from './Line3P.ts'

describe('Plane3P', () => {
  describe('meet', () => {
    it('with xy-plane and yz-plane returns y-axis', () => {
      const a = Plane3P.XY_PLANE
      const b = Plane3P.YZ_PLANE

      const result = a.meet(b)

      const expected = Line3P.Y_AXIS
      expect(result).toBeLine3P(expected)
    })
  })
})
