import type { Index2D } from '../../lib/math/Index2D.ts'
import { vec2, type Vec2 } from '../../lib/math/vector/Vec2.ts'

export function cell_corners(
  index: Index2D,
  cell_size: number,
): { top_left: Vec2; top_right: Vec2; bottom_left: Vec2; bottom_right: Vec2 } {
  const { i, j } = index
  const left = j * cell_size
  const right = left + cell_size
  const top = i * cell_size
  const bottom = top + cell_size

  return {
    top_left: vec2(left, top),
    top_right: vec2(right, top),
    bottom_left: vec2(left, bottom),
    bottom_right: vec2(right, bottom),
  }
}

export function cell_center(index: Index2D, cell_size: number): Vec2 {
  const { i, j } = index
  const x = (j + 0.5) * cell_size
  const y = (i + 0.5) * cell_size
  return vec2(x, y)
}
