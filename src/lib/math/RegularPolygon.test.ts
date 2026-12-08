import { describe, it, expect } from 'vitest'
import { RegularPolygon } from './RegularPolygon.ts'

describe('RegularPolygon', () => {
  describe('constructor', () => {
    it('with square returns correct dimensions', () => {
      const result = new RegularPolygon(4, 2)

      expect(result.radius).toBe(2)
      expect(result.side_length).toBeCloseTo(4 / Math.SQRT2)
      expect(result.edge_dist).toBeCloseTo(2 / Math.SQRT2)
    })

    it('with hexagon returns correct dimensions', () => {
      const result = new RegularPolygon(6, 2)

      expect(result.radius).toBe(2)
      expect(result.side_length).toBeCloseTo(2)
      expect(result.edge_dist).toBeCloseTo(Math.sqrt(3))
    })
  })

  describe('from_side_length', () => {
    it('with square returns correct dimensions', () => {
      const result = RegularPolygon.from_side_length(4, 2)

      expect(result.side_length).toBe(2)
      expect(result.radius).toBeCloseTo(Math.SQRT2)
      expect(result.edge_dist).toBeCloseTo(1)
    })

    it('with hexagon returns correct dimensions', () => {
      const result = RegularPolygon.from_side_length(6, 2)

      expect(result.side_length).toBe(2)
      expect(result.radius).toBeCloseTo(2)
      expect(result.edge_dist).toBeCloseTo(Math.sqrt(3))
    })
  })

  describe('from_edge_dist', () => {
    it('with square returns correct dimensions', () => {
      const result = RegularPolygon.from_edge_dist(4, 2)

      expect(result.edge_dist).toBe(2)
      expect(result.side_length).toBeCloseTo(4)
      expect(result.radius).toBeCloseTo(2 * Math.SQRT2)
    })

    it('with hexagon returns correct dimensions', () => {
      const result = RegularPolygon.from_edge_dist(6, 2)

      expect(result.edge_dist).toBe(2)
      expect(result.side_length).toBeCloseTo(4 / Math.sqrt(3))
      expect(result.radius).toBeCloseTo(4 / Math.sqrt(3))
    })
  })
})
