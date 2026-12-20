import { describe, it, expect } from 'vitest'
import { Point3P } from './Point3P.ts'
import { Plane3P } from './Plane3P.ts'
import { Direction3P } from './Direction3P.ts'

describe('Line3P', () => {
  describe('join', () => {
    it('with point computes plane containing both', () => {
      const a = new Point3P(1, 1, -1)
      const b = new Point3P(1, 1, 1)
      const line_ab = a.join(b)
      const c = new Point3P(1, -1, -1)

      const result = line_ab.join(c)

      const expected = new Plane3P(1, 0, 0, 1)
      expect(result).toBePlane3P(expected)
    })

    it('with direction computes plane containing both', () => {
      const a = new Point3P(1, 1, -1)
      const b = new Point3P(1, 1, 1)
      const line_ab = a.join(b)
      const dir = new Direction3P(0, -1, 0)

      const result = line_ab.join(dir)

      const expected = new Plane3P(1, 0, 0, 1)
      expect(result).toBePlane3P(expected)
    })
  })

  describe('meet', () => {
    it('with plane computes intersection', () => {
      const a = new Point3P(1, 1, -1)
      const b = new Point3P(1, 1, 1)
      const line_ab = a.join(b)
      const cube_face_z = new Plane3P(0, 0, 1, 1)

      const result = line_ab.meet(cube_face_z)

      const expected = b
      expect(result).toBePoint3P(expected)
    })

    it('with parallel plane computes direction', () => {
      const a = new Point3P(1, 1, -1)
      const b = new Point3P(1, 1, 1)
      const line_ab = a.join(b)
      // cube -y face
      const parallel_plane = new Plane3P(0, -1, 0, 1)

      const result = line_ab.meet(parallel_plane)

      // Planes are 2 units apart
      const expected = new Direction3P(0, 0, 2)
      expect(result).toBeDirection3P(expected)
    })
  })
})
