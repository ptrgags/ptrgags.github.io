import { CardinalDirection } from '../../lib/data_structures/CardinalDirection.ts'
import type { Grid, Index2D } from '../../lib/data_structures/Grid.ts'
import { by_pairs } from '../../lib/iteration/by_pairs.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import type { MazeCell } from '../../lib/maze/RandomDFSMaze.ts'
import type { SolutionCell } from '../../lib/maze/solve_maze.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { Polyline } from '../../lib/primitives/Polyline.ts'
import { Rect } from '../../lib/primitives/Rect.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { vec2, type Vec2 } from '../../lib/primitives/Vec2.ts'
import { Oklch } from '../../lib/styling/Oklch.ts'
import { Style } from '../../lib/styling/Style.ts'
import { cell_center } from './cell_positions.ts'

export function render_walls(maze: Grid<MazeCell>, cell_size: number): LineSegment[] {
  const walls: LineSegment[] = []

  for (const edge of maze.iter_vertical_edges()) {
    if (edge.right) {
      const cell = maze.get(edge.right)
      if (!cell.is_connected(CardinalDirection.LEFT)) {
        const x = edge.right.j * cell_size
        const y1 = edge.right.i * cell_size
        const y2 = (edge.right.i + 1) * cell_size
        walls.push(new LineSegment(vec2(x, y1), vec2(x, y2)))
      }
    } else if (edge.left) {
      const cell = maze.get(edge.left)
      if (!cell.is_connected(CardinalDirection.RIGHT)) {
        const x = (edge.left.j + 1) * cell_size
        const y1 = edge.left.i * cell_size
        const y2 = (edge.left.i + 1) * cell_size
        walls.push(new LineSegment(vec2(x, y1), vec2(x, y2)))
      }
    }
  }

  for (const edge of maze.iter_horizontal_edges()) {
    if (edge.below) {
      const cell = maze.get(edge.below)
      if (!cell.is_connected(CardinalDirection.UP)) {
        const x1 = edge.below.j * cell_size
        const x2 = (edge.below.j + 1) * cell_size
        const y = edge.below.i * cell_size
        walls.push(new LineSegment(vec2(x1, y), vec2(x2, y)))
      }
    } else if (edge.above) {
      const cell = maze.get(edge.above)
      if (!cell.is_connected(CardinalDirection.DOWN)) {
        const x1 = edge.above.j * cell_size
        const x2 = (edge.above.j + 1) * cell_size
        const y = (edge.above.i + 1) * cell_size
        walls.push(new LineSegment(vec2(x1, y), vec2(x2, y)))
      }
    }
  }

  return walls
}

export function render_path(path: Index2D[], cell_size: number): Polyline {
  const vertices = path.map((x) => cell_center(x, cell_size))
  return new Polyline({ vertices, closed: false })
}

export function render_all_paths(solution: Grid<SolutionCell>, cell_size: number): LineSegment[] {
  const lines: LineSegment[] = []
  solution.for_each((index, cell) => {
    if (cell.parent === undefined) {
      return
    }

    const center = cell_center(index, cell_size)
    const parent_center = cell_center(cell.parent, cell_size)
    lines.push(new LineSegment(center, parent_center))
  })
  return lines
}

export function render_depth_gradient(
  solution: Grid<SolutionCell>,
  cell_size: number,
  start_color: Oklch,
  end_color: Oklch,
): Drawable {
  const max_depth = solution.reduce((acc, cell) => Math.max(acc, cell.depth), 0)
  const depth_steps = max_depth + 1
  const gradient = Oklch.gradient(start_color, end_color, depth_steps)

  const scale_factor = 0.5
  const marker_dimensions = new Direction2P(cell_size, cell_size).scale(scale_factor)

  const depth_gradient = solution.map_array((index, cell) => {
    const center = cell_center(index, cell_size)
    const depth_color = gradient[cell.depth % depth_steps]
    const depth_style = Style.flat(depth_color)
    const depth_rect = Rect.from_center(center, marker_dimensions)
    return style(depth_style, depth_rect)
  })

  return group(...depth_gradient)
}
