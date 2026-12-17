import { describe, it, expect } from 'vitest'
import { Point3P } from './Point3P.ts'
import { Line3P } from './Line3P.ts'
import { Even3P } from './Even3P.ts'
import { Direction3P } from './Direction3P.ts'
import { Plane3P } from './Plane3P.ts'

describe('Point3P', () => {
  describe('join', () => {
    it('with point computes line between points', () => {
      const a = new Point3P(1, 1, -1)
      const b = new Point3P(1, 1, 1)

      const result = a.join(b)

      const xy = 1
      const xo = -1
      const yo = 1
      const expected = new Line3P(new Even3P(0, xy, 0, xo, 0, yo, 0, 0))
      expect(result).toBeLine3P(expected)
    })

    it('with direction computes line through point in that direction', () => {
      const a = new Point3P(1, 0, 0)
      const dir = new Direction3P(1, 0, 0)

      const result = a.join(dir)

      const expected = Line3P.X_AXIS
      expect(result).toBeLine3P(expected)
    })

    it('with line computes plane containing both', () => {
      const c = new Point3P(1, -1, -1)
      const a = new Point3P(1, 1, -1)
      const b = new Point3P(1, 1, 1)
      const line_ab = a.join(b)

      const result = c.join(line_ab)

      // plane through +x face of unit cube
      const expected = new Plane3P(1, 0, 0, 1)
      expect(result).toBePlane3P(expected)
    })
  })
})
