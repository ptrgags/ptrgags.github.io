import { describe, it, expect } from 'vitest'
import { Circle } from './Circle.ts'
import { BezierCurve } from './BezierCurve.ts'
import { QUARTER_CIRCLE_TANGENT_LENGTH } from './arc_to_bezier.ts'
import { Point2P } from '../math/pga2d/Point2P.ts'
import { expect_arrays } from '../test-helpers/expect_arrays.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { vec2 } from '../math/vector/Vec2.ts'
import { Rigid } from './Rigid.ts'

describe('Circle', () => {
  describe('to_bezier_curves', () => {
    it('with unit circle gives correct bezier curves', () => {
      const result = Circle.UNIT_CIRCLE.to_bezier_curves()

      const expected = [
        new BezierCurve(
          new Point2P(1, 0),
          new Point2P(1, QUARTER_CIRCLE_TANGENT_LENGTH),
          new Point2P(QUARTER_CIRCLE_TANGENT_LENGTH, 1),
          new Point2P(0, 1),
        ),
        new BezierCurve(
          new Point2P(0, 1),
          new Point2P(-QUARTER_CIRCLE_TANGENT_LENGTH, 1),
          new Point2P(-1, QUARTER_CIRCLE_TANGENT_LENGTH),
          new Point2P(-1, 0),
        ),
        new BezierCurve(
          new Point2P(-1, 0),
          new Point2P(-1, -QUARTER_CIRCLE_TANGENT_LENGTH),
          new Point2P(-QUARTER_CIRCLE_TANGENT_LENGTH, -1),
          new Point2P(0, -1),
        ),
        new BezierCurve(
          new Point2P(0, -1),
          new Point2P(QUARTER_CIRCLE_TANGENT_LENGTH, -1),
          new Point2P(1, -QUARTER_CIRCLE_TANGENT_LENGTH),
          new Point2P(1, 0),
        ),
      ]
      expect_arrays(result, expected, (result, expected) => {
        expect(result).toBeBezier(expected)
      })
    })

    it('with other circle returns correct bezier curves', () => {
      const displacement = new Direction2P(3, -2)
      const r = 2
      const circle = new Circle(displacement, r)

      const result = circle.to_bezier_curves()

      const expected = [
        new BezierCurve(
          new Point2P(r, 0).add(displacement),
          new Point2P(r, r * QUARTER_CIRCLE_TANGENT_LENGTH).add(displacement),
          new Point2P(r * QUARTER_CIRCLE_TANGENT_LENGTH, r).add(displacement),
          new Point2P(0, r).add(displacement),
        ),
        new BezierCurve(
          new Point2P(0, r).add(displacement),
          new Point2P(-r * QUARTER_CIRCLE_TANGENT_LENGTH, r).add(displacement),
          new Point2P(-r, r * QUARTER_CIRCLE_TANGENT_LENGTH).add(displacement),
          new Point2P(-r, 0).add(displacement),
        ),
        new BezierCurve(
          new Point2P(-r, 0).add(displacement),
          new Point2P(-r, -r * QUARTER_CIRCLE_TANGENT_LENGTH).add(displacement),
          new Point2P(-r * QUARTER_CIRCLE_TANGENT_LENGTH, -r).add(displacement),
          new Point2P(0, -r).add(displacement),
        ),
        new BezierCurve(
          new Point2P(0, -r).add(displacement),
          new Point2P(r * QUARTER_CIRCLE_TANGENT_LENGTH, -r).add(displacement),
          new Point2P(r, -r * QUARTER_CIRCLE_TANGENT_LENGTH).add(displacement),
          new Point2P(r, 0).add(displacement),
        ),
      ]
      expect_arrays(result, expected, (result, expected) => {
        expect(result).toBeBezier(expected)
      })
    })
  })

  describe('transform', () => {
    it('with translation moves center but leaves radius unchanged', () => {
      const circle = new Circle(vec2(3, 4), 5)
      const trans = Rigid.translation(vec2(-1, 2))

      const result = circle.transform(trans)

      const expected = new Circle(vec2(2, 6), 5)
      expect(result).toBeCircle(expected)
    })

    // TODO: Right now I don't have transformations that change length
  })
})
