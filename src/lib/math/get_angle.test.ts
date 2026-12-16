import { describe, it, expect } from 'vitest'
import { get_angle } from './get_angle.ts'
import { vec2 } from '../primitives/Vec2.ts'

describe('get_angle', () => {
  it('with origin returns 0', () => {
    const result = get_angle(vec2(0, 0))

    const expected = 0
    expect(result).toBeCloseTo(expected)
  })

  it('with a point on the +x axis returns 0', () => {
    const result = get_angle(vec2(3, 0))

    const expected = 0
    expect(result).toBeCloseTo(expected)
  })

  it('with a point on the +y axis returns pi/2', () => {
    const result = get_angle(vec2(0, 3))

    const expected = Math.PI / 2
    expect(result).toBeCloseTo(expected)
  })

  it('with a point on the -y axis returns 3pi/2, not -pi/2', () => {
    const result = get_angle(vec2(0, -3))

    const expected = (3 * Math.PI) / 2
    expect(result).toBeCloseTo(expected)
  })

  it('with a point +x, +y returns pi/4', () => {
    const result = get_angle(vec2(3, 3))

    const expected = Math.PI / 4
    expect(result).toBeCloseTo(expected)
  })

  it('with a point on the -x axis returns pi', () => {
    const result = get_angle(vec2(-3, 0))

    const expected = Math.PI
    expect(result).toBeCloseTo(expected)
  })

  it('with arbitrary point computes correct angle', () => {
    const result = get_angle(vec2(-3, -4))

    // atan(4/3) computed in Desmos. Rotate this halfway around the circle
    // by adding 5
    const expected = 0.92723 + Math.PI
    expect(result).toBeCloseTo(expected)
  })
})
