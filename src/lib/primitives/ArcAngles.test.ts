import { describe, it, expect } from 'vitest'
import { AngleOrientation, ArcAngles } from './ArcAngles.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { Rigid } from './Rigid.ts'
import { vec2 } from '../math/vector/Vec2.ts'

describe('ArcAngles', () => {
  describe('angle', () => {
    it('with 0 returns reduced start angle', () => {
      const angles = new ArcAngles(-Math.PI / 2, Math.PI / 4, AngleOrientation.POSITIVE)

      const result = angles.angle(0)

      const expected = (3 * Math.PI) / 2
      expect(result).toBeCloseTo(expected)
    })

    it('with 1 returns end angle', () => {
      const angles = new ArcAngles(-Math.PI / 2, Math.PI / 4, AngleOrientation.POSITIVE)

      const result = angles.angle(1)

      const expected = Math.PI / 4
      expect(result).toBeCloseTo(expected)
    })

    it('with 0.5 returns angle in between', () => {
      const angles = new ArcAngles(-Math.PI / 2, Math.PI / 4, AngleOrientation.POSITIVE)

      const result = angles.angle(0.5)

      const expected = (15 * Math.PI) / 8
      expect(result).toBeCloseTo(expected)
    })

    it('with negative orientation returns correct value', () => {
      const angles = new ArcAngles(-Math.PI / 2, Math.PI / 4, AngleOrientation.NEGATIVE)

      const result = angles.angle(0.5)

      const expected = (7 * Math.PI) / 8
      expect(result).toEqual(expected)
    })
  })

  describe('subtended_angle', () => {
    it('with identical endpoints returns 0', () => {
      const angles = new ArcAngles(Math.PI, Math.PI, AngleOrientation.POSITIVE)

      const result = angles.subtended_angle

      const expected = 0
      expect(result).toBeCloseTo(expected)
    })

    it('with angles in positive order and POSITIVE returns correct angle', () => {
      const angles = new ArcAngles(-Math.PI / 2, Math.PI / 4, AngleOrientation.POSITIVE)

      const result = angles.subtended_angle

      const expected = (3 * Math.PI) / 4
      expect(result).toBeCloseTo(expected)
    })

    it('with angles in negative order and POSITIVE returns correct angle', () => {
      const angles = new ArcAngles(Math.PI / 4, -Math.PI / 2, AngleOrientation.POSITIVE)

      const result = angles.subtended_angle

      const expected = (5 * Math.PI) / 4
      expect(result).toBeCloseTo(expected)
    })

    it('with angles in negative order and NEGATIVE returns correct angle', () => {
      const angles = new ArcAngles(Math.PI / 4, -Math.PI / 2, AngleOrientation.NEGATIVE)

      const result = angles.subtended_angle

      const expected = (3 * Math.PI) / 4
      expect(result).toBeCloseTo(expected)
    })

    it('with angles in positive order and NEGATIVE returns correct angle', () => {
      const angles = new ArcAngles(-Math.PI / 2, Math.PI / 4, AngleOrientation.NEGATIVE)

      const result = angles.subtended_angle

      const expected = (5 * Math.PI) / 4
      expect(result).toEqual(expected)
    })
  })

  describe('unit_tangent', () => {
    it('with 0 returns tangent at start point', () => {
      const angles = new ArcAngles(-Math.PI / 4, Math.PI / 4, AngleOrientation.POSITIVE)

      const result = angles.unit_tangent(0)

      const expected = new Direction2P(Math.SQRT1_2, Math.SQRT1_2)
      expect(result).toBeDirection2P(expected)
    })

    it('with 1 returns tangent at end point', () => {
      const angles = new ArcAngles(-Math.PI / 4, Math.PI / 4, AngleOrientation.POSITIVE)

      const result = angles.unit_tangent(1)

      const expected = new Direction2P(-Math.SQRT1_2, Math.SQRT1_2)
      expect(result).toBeDirection2P(expected)
    })

    it('with 0.5 returns tangent in middle', () => {
      const angles = new ArcAngles(-Math.PI / 4, Math.PI / 4, AngleOrientation.POSITIVE)

      const result = angles.unit_tangent(0.5)

      const expected = Direction2P.DIR_Y
      expect(result).toBeDirection2P(expected)
    })

    it('with negative arc returns correct tangent', () => {
      const angles = new ArcAngles(Math.PI / 4, -Math.PI / 6, AngleOrientation.NEGATIVE)

      const result = angles.unit_tangent(1)

      const expected = new Direction2P(-1 / 2, -Math.sqrt(3) / 2)
      expect(result).toBeDirection2P(expected)
    })
  })

  describe('transform', () => {
    it('with translation fixes angles', () => {
      const angles = new ArcAngles(Math.PI / 4, (3 * Math.PI) / 4, AngleOrientation.POSITIVE)
      const trans = Rigid.translation(vec2(3, 4))

      const result = angles.transform(trans)

      const expected = angles
      expect(result).toEqual(expected)
    })

    it('with reflection reverses angles and orientation', () => {
      const angles = new ArcAngles(Math.PI / 4, (3 * Math.PI) / 4, AngleOrientation.POSITIVE)

      const result = angles.transform(Rigid.FLIP_Y)

      const expected = new ArcAngles(-Math.PI / 4, (-3 * Math.PI) / 4, AngleOrientation.NEGATIVE)
      expect(result).toEqual(expected)
    })
  })
})
