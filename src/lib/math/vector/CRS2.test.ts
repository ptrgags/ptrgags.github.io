import { describe, it, expect } from 'vitest'
import { CRS2 } from './CRS2.ts'
import { vec2 } from '../../primitives/Vec2.ts'
import { Direction2P } from '../pga2d/Direction2P.ts'
import { Point2P } from '../pga2d/Point2P.ts'

describe('CRS2', () => {
  it('tangent_frame computes the correct normal', () => {
    const result = CRS2.tangent_frame(vec2(2, 3), vec2(1 / 2, Math.sqrt(3) / 2))

    const expected = new CRS2(
      vec2(2, 3),
      vec2(1 / 2, Math.sqrt(3) / 2),
      vec2(-Math.sqrt(3) / 2, 1 / 2),
    )
    expect(result).toEqual(expected)
  })

  it('offset computes offset ignoring origin', () => {
    const crs = new CRS2(vec2(2, 3), vec2(1, 1), vec2(2, -3))

    const result = crs.offset(vec2(3, 4))

    // 3 * (1, 1) + 4 * (2, -3)
    // = (3, 3) + (8, -12)
    // = (11, -9)
    const expected = new Direction2P(11, -9)
    expect(result).toBeDirection2P(expected)
  })

  it('position computes point accounting for origin', () => {
    const crs = new CRS2(vec2(2, 3), vec2(1, 1), vec2(2, -3))

    const result = crs.position(vec2(3, 4))

    // offset = (11, -9) (see offset test)
    // position = (2, 3) + (11, -9) = (13, -6)
    const expected = new Point2P(13, -6)
    expect(result).toBePoint2P(expected)
  })
})
