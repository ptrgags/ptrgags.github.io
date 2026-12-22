import { describe, it, expect } from 'vitest'
import { LineSegment } from './LineSegment.ts'
import { vec2 } from '../math/vector/Vec2.ts'
import { Rigid } from './Rigid.ts'

describe('LineSegment', () => {
  describe('transform', () => {
    it('with transformation moves segment', () => {
      const segment = new LineSegment(vec2(0, 0), vec2(1, 1))
      const xform = new Rigid({
        translation: vec2(3, 0),
        flip: true,
      })

      const result = segment.transform(xform)

      const expected = new LineSegment(vec2(3, 0), vec2(4, -1))
      expect(result).toBeLineSegment(expected)
    })
  })
})
