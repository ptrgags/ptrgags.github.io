import type { GridIndex } from '../../lib/data_structures/Grid.ts'
import { vec2, type Vec2 } from '../../lib/primitives/Vec2.ts'

export function cell_corners(
  index: GridIndex,
  cell_size: number,
): { top_left: Vec2; top_right: Vec2; bottom_left: Vec2; bottom_right: Vec2 } {
  const left = index.j * cell_size
  const right = left + cell_size
  const top = index.i * cell_size
  const bottom = top + cell_size

  return {
    top_left: vec2(left, top),
    top_right: vec2(right, top),
    bottom_left: vec2(left, bottom),
    bottom_right: vec2(right, bottom),
  }
}

export function cell_center(index: GridIndex, cell_size: number): Vec2 {
  const x = (index.j + 0.5) * cell_size
  const y = (index.i + 0.5) * cell_size
  return vec2(x, y)
}
