import { FlagSet } from '../../lib/binary/FlagSet.ts'
import { CardinalDirection } from '../../lib/data_structures/CardinalDirection.ts'
import { GridIndex, type Grid } from '../../lib/data_structures/Grid.ts'
import type { Index2D } from '../../lib/math/Index2D.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import type { MazeCell } from '../../lib/maze/RandomDFSMaze.ts'
import type { SolutionCell } from '../../lib/maze/solve_maze.ts'
import { AngleOrientation, ArcAngles } from '../../lib/primitives/ArcAngles.ts'
import { Circle } from '../../lib/primitives/Circle.ts'
import { CircularArc } from '../../lib/primitives/CircularArc.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { Group } from '../../lib/primitives/Group.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { Polyline } from '../../lib/primitives/Polyline.ts'
import { Rect } from '../../lib/primitives/Rect.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { Text } from '../../lib/primitives/Text.ts'
import { vec2, VSVec2, type Vec2 } from '../../lib/primitives/Vec2.ts'
import { Oklch } from '../../lib/styling/Oklch.ts'
import { Style } from '../../lib/styling/Style.ts'
import { TextStyle } from '../../lib/styling/TextStyle.ts'
import { cell_center, cell_corners } from './cell_positions.ts'
import { get_key_path, type LockAndKey, type MazeBranchCell } from './maze_locks.ts'

export function render_cell_walls(
  index: GridIndex,
  cell_size: number,
  wall_flags: FlagSet,
): LineSegment[] {
  const { top_left, top_right, bottom_left, bottom_right } = cell_corners(index, cell_size)
  const walls: LineSegment[] = []

  if (wall_flags.has_flag(CardinalDirection.UP)) {
    walls.push(new LineSegment(top_left, top_right))
  }

  if (wall_flags.has_flag(CardinalDirection.DOWN)) {
    walls.push(new LineSegment(bottom_left, bottom_right))
  }

  if (wall_flags.has_flag(CardinalDirection.LEFT)) {
    walls.push(new LineSegment(top_left, bottom_left))
  }

  if (wall_flags.has_flag(CardinalDirection.RIGHT)) {
    walls.push(new LineSegment(top_right, bottom_right))
  }

  return walls
}

export function render_walls(maze: Grid<MazeCell>, cell_size: number): LineSegment[] {
  const walls: LineSegment[] = []

  maze.for_each((index, cell) => {
    const wall_flags = new FlagSet(0, 4)

    // always check the top and left sides
    if (!cell.is_connected(CardinalDirection.LEFT)) {
      wall_flags.set_flag(CardinalDirection.LEFT)
    }
    if (!cell.is_connected(CardinalDirection.UP)) {
      wall_flags.set_flag(CardinalDirection.UP)
    }

    // if we're at the right/bottom edges, then also check the relevant
    // boundary edges
    const { i, j } = index
    if (i === maze.rows - 1 && !cell.is_connected(CardinalDirection.DOWN)) {
      wall_flags.set_flag(CardinalDirection.DOWN)
    }
    if (j === maze.cols - 1 && !cell.is_connected(CardinalDirection.RIGHT)) {
      wall_flags.set_flag(CardinalDirection.RIGHT)
    }

    walls.push(...render_cell_walls(index, cell_size, wall_flags))
  })

  return walls
}

export function render_path(path: GridIndex[], cell_size: number): Polyline {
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

export function render_branches(
  branches: Grid<MazeBranchCell>,
  cell_size: number,
  start_color: Oklch,
  end_color: Oklch,
): Drawable {
  const max_branch = branches.reduce((acc, cell) => Math.max(acc, cell.branch), 0)
  const depth_steps = max_branch + 1
  const gradient = Oklch.gradient(start_color, end_color, depth_steps)

  const scale_factor = 0.75
  const marker_dimensions = new Direction2P(cell_size, cell_size).scale(scale_factor)

  const text_style = new TextStyle(cell_size * 0.5, 'center', 'center')

  const labels = branches.map_array((index, cell) => {
    const center = cell_center(index, cell_size)
    const label = new Text(`${cell.branch}`, center)

    // Mark missing cells in white, that would indicate a bug.
    const depth_color = cell.branch !== -1 ? gradient[cell.branch % depth_steps] : Oklch.grey(1.0)
    const depth_style = cell.on_solution_path
      ? Style.flat(depth_color)
      : Style.lines(depth_color, 2)
    const depth_rect = Rect.from_center(center, marker_dimensions)
    return group(style(depth_style, depth_rect), style(Style.DEFAULT_FLAT, label))
  })

  return style(text_style, ...labels)
}

function lock_motif(cell_center: Vec2, cell_size: number): Drawable {
  const r = 0.5 * cell_size
  const body = new Rect(
    VSVec2.add(cell_center, vec2(-0.5 * r, 0)),
    new Direction2P(0.5 * cell_size, 0.75 * r),
  )
  const shackle = new CircularArc(
    new Circle(cell_center, 0.5 * r),
    new ArcAngles(0, Math.PI, AngleOrientation.NEGATIVE),
  )

  return group(body, shackle)
}

function key_motif(cell_center: Vec2, cell_size: number): Drawable {
  const r = 0.5 * cell_size
  const bow_center = VSVec2.add(cell_center, vec2(0.5 * r, -0.5 * r))
  const bow = new Circle(bow_center, 0.25 * r)

  const shank_end = VSVec2.add(cell_center, VSVec2.scale(r, vec2(-0.5, 0.5)))

  const tooth_length = cell_size / 8

  const shank = new LineSegment(bow_center, shank_end)
  const tooth1 = new LineSegment(
    shank_end,
    VSVec2.combo([1, tooth_length], [shank_end, vec2(1, 1)]),
  )
  const tooth2 = new LineSegment(
    VSVec2.combo([1, tooth_length], [shank_end, vec2(1, -1)]),
    VSVec2.combo([1, tooth_length], [shank_end, vec2(2, 0)]),
  )

  return group(shank, bow, tooth1, tooth2)
}

export function render_locks(locks: GridIndex[], styles: Style[], cell_size: number): Drawable {
  const result: Drawable[] = []
  locks.map((lock, i) => {
    const center = cell_center(lock, cell_size)
    const icon = lock_motif(center, cell_size)
    result.push(style(styles[i], icon))
  })

  return group(...result)
}

export function render_keys(keys: GridIndex[], styles: Style[], cell_size: number): Drawable {
  const result: Drawable[] = []
  keys.map((key, i) => {
    const center = cell_center(key, cell_size)
    const icon = key_motif(center, cell_size)
    result.push(style(styles[i], icon))
  })

  return group(...result)
}

export function render_locks_and_keys(
  locks_and_keys: LockAndKey[],
  styles: Style[],
  cell_size: number,
): Drawable {
  const color_layers: Drawable[] = []

  locks_and_keys.forEach(({ key, lock }, i) => {
    const key_center = cell_center(key, cell_size)
    const lock_center = cell_center(lock, cell_size)

    const lock_icon = lock_motif(lock_center, cell_size)

    const key_icon = key_motif(key_center, cell_size)
    color_layers.push(style(styles[i], lock_icon, key_icon))
  })

  return group(...color_layers)
}

export function render_key_path(
  branches: Grid<MazeBranchCell>,
  key_cell: GridIndex,
  cell_size: number,
): Polyline {
  const path = get_key_path(branches, key_cell)
  return render_path(path, cell_size)
}
