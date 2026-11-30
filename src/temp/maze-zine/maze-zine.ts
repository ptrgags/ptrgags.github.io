import type p5 from 'p5'
import type { DrawP5 } from '../../lib/p5-helpers/DrawP5.ts'
import { make_sketch, make_static_sketch, type SceneP5 } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { ATC_SCREEN, SWATCH } from '../../core/dimensions.ts'
import { generate_maze, MazeCell } from '../../lib/maze/RandomDFSMaze.ts'
import { Index2D, type Grid } from '../../lib/data_structures/Grid.ts'
import { CardinalDirection } from '../../lib/data_structures/CardinalDirection.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { vec2, type Vec2 } from '../../lib/primitives/Vec2.ts'
import { Style } from '../../lib/styling/Style.ts'
import { Zine } from '../../lib/printables/Zine.ts'
import { range } from '../../lib/math/iteration/range.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { Oklch } from '../../lib/styling/Oklch.ts'
import { Color } from '../../lib/styling/Color.ts'
import type { Printable } from '../../lib/printables/Printable.ts'
import { US_LETTER_INCHES } from '../../lib/printables/dimensions.ts'
import { get_path, solve_maze } from '../../lib/maze/solve_maze.ts'
import { Circle } from '../../lib/primitives/Circle.ts'
import { by_pairs } from '../../lib/iteration/by_pairs.ts'
import { Polyline } from '../../lib/primitives/Polyline.ts'
import { Rect } from '../../lib/primitives/Rect.ts'

function* make_edges(maze: Grid<MazeCell>, cell_size: number): Generator<Drawable> {
  for (const edge of maze.iter_vertical_edges()) {
    if (edge.right) {
      const cell = maze.get(edge.right)
      if (!cell.is_connected(CardinalDirection.LEFT)) {
        const x = edge.right.j * cell_size
        const y1 = edge.right.i * cell_size
        const y2 = (edge.right.i + 1) * cell_size
        yield new LineSegment(vec2(x, y1), vec2(x, y2))
      }
    } else if (edge.left) {
      const cell = maze.get(edge.left)
      if (!cell.is_connected(CardinalDirection.RIGHT)) {
        const x = (edge.left.j + 1) * cell_size
        const y1 = edge.left.i * cell_size
        const y2 = (edge.left.i + 1) * cell_size
        yield new LineSegment(vec2(x, y1), vec2(x, y2))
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
        yield new LineSegment(vec2(x1, y), vec2(x2, y))
      }
    } else if (edge.above) {
      const cell = maze.get(edge.above)
      if (!cell.is_connected(CardinalDirection.DOWN)) {
        const x1 = edge.above.j * cell_size
        const x2 = (edge.above.j + 1) * cell_size
        const y = (edge.above.i + 1) * cell_size
        yield new LineSegment(vec2(x1, y), vec2(x2, y))
      }
    }
  }
}

function cell_center(index: Index2D, cell_size: number): Vec2 {
  const x = (index.j + 0.5) * cell_size
  const y = (index.i + 0.5) * cell_size
  return vec2(x, y)
}

function make_path(path: Index2D[], cell_size: number): LineSegment[] {
  return by_pairs(path)
    .map(([idx_a, idx_b]) => {
      const a = cell_center(idx_a, cell_size)
      const b = cell_center(idx_b, cell_size)
      return new LineSegment(a, b)
    })
    .toArray()
}

function one_maze(): Drawable {
  const CELL_SIZE = 25
  const GRID_DIMENSIONS = ATC_SCREEN.dimensions.scale(1 / CELL_SIZE)
  const maze = generate_maze(GRID_DIMENSIONS.height, GRID_DIMENSIONS.width)
  const solution = solve_maze(maze, new Index2D(0, 0))

  const lines: LineSegment[] = []

  let max_depth = 0
  solution.for_each((_, cell) => {
    max_depth = Math.max(cell.depth, max_depth)
  })

  const depth_steps = max_depth + 1
  const DOT_RADIUS = 8
  const HUE = 180
  const GRADIENT = Oklch.gradient(new Oklch(0.3, 0.1, HUE), new Oklch(0.9, 0.1, HUE), depth_steps)
  const depth_dots: Drawable[] = []

  solution.for_each((index, cell) => {
    const center = cell_center(index, CELL_SIZE)
    const depth_color = GRADIENT[cell.depth % depth_steps]
    const depth_style = Style.flat(depth_color)
    const depth_dot = new Circle(center, DOT_RADIUS)
    depth_dots.push(style(depth_style, depth_dot))

    if (cell.parent !== undefined) {
      const parent_center = cell_center(cell.parent, CELL_SIZE)
      lines.push(new LineSegment(center, parent_center))
    }
  })

  const solution_path = get_path(solution, new Index2D(27, 19))

  return group(
    style(Style.DEFAULT_LINES, ...make_edges(maze, CELL_SIZE)),
    style(Style.lines(Color.RED, 2), ...lines),
    ...depth_dots,
    style(Style.lines(Color.YELLOW, 4), ...make_path(solution_path, CELL_SIZE)),
  )
}

function maze_zines(): Printable {
  // generate a big maze, 6 ATC pages wide
  const { width, height } = ATC_SCREEN.dimensions
  const BIG_CELL_SIZE = 25
  const rows = height / BIG_CELL_SIZE
  const page_cols = width / BIG_CELL_SIZE
  const cols = 6 * page_cols
  const maze = generate_maze(rows, cols)

  // Compute the solution up before we carve the entrance and exit
  const ENTRANCE = new Index2D(rows - 4, 0)
  const EXIT = new Index2D(2, cols - 1)
  const solution = solve_maze(maze, ENTRANCE)

  // Open up an entrance and exit
  maze.get(ENTRANCE).connection_flags.set_flag(CardinalDirection.LEFT)
  maze.get(EXIT).connection_flags.set_flag(CardinalDirection.RIGHT)

  // Outline the pages in light grey so I know where to fold the pages,
  // without being confused for maze walls
  const STYLE_OUTLINE = Style.lines(Oklch.grey(0.9), 1)
  const page_rect = style(STYLE_OUTLINE, ATC_SCREEN)

  const STYLE_WALLS = Style.lines(Color.BLACK, 6)

  // Slice the maze into 6 pages since some will be rotated upside-down
  const [page1, page2, page3, page4, page5, page6] = range(6).map((i) => {
    const subgrid = maze.subgrid(new Index2D(0, i * page_cols), new Direction2P(page_cols, rows))
    const walls = make_edges(subgrid, BIG_CELL_SIZE)
    return group(page_rect, style(STYLE_WALLS, ...walls))
  })

  // Draw the entrance and exit on the covers
  const entrance_x = (page_cols - 1) * BIG_CELL_SIZE
  const entrance_y = ENTRANCE.i * BIG_CELL_SIZE
  const entrance = style(
    STYLE_WALLS,
    new LineSegment(vec2(entrance_x, entrance_y), vec2(entrance_x + BIG_CELL_SIZE, entrance_y)),
    new LineSegment(
      vec2(entrance_x, entrance_y + BIG_CELL_SIZE),
      vec2(entrance_x + BIG_CELL_SIZE, entrance_y + BIG_CELL_SIZE),
    ),
  )

  const exit_x = 0
  const exit_y = EXIT.i * BIG_CELL_SIZE
  const exit = style(
    STYLE_WALLS,
    new LineSegment(vec2(exit_x, exit_y), vec2(exit_x + BIG_CELL_SIZE, exit_y)),
    new LineSegment(
      vec2(exit_x, exit_y + BIG_CELL_SIZE),
      vec2(exit_x + BIG_CELL_SIZE, exit_y + BIG_CELL_SIZE),
    ),
  )

  const zine = new Zine({
    pages: {
      front: group(page_rect, entrance),
      page1,
      page2,
      page3,
      page4,
      page5,
      page6,
      back: group(page_rect, exit),
    },
    pixels_per_inch: 200,
  })

  // now let's make a new page to draw the solution
  const SMALL_CELL_SIZE = 16
  const small_walls = make_edges(maze, SMALL_CELL_SIZE)
  const solution_vertices = [
    //new Index2D(ENTRANCE.i, ENTRANCE.j - 1),
    ...get_path(solution, EXIT),
    //new Index2D(EXIT.i, EXIT.j + 1),
  ].map((x) => cell_center(x, SMALL_CELL_SIZE))

  const PRINT_AREA = ATC_SCREEN.dimensions.mul_components(new Direction2P(4, 2))

  const solution_scene = group(
    style(STYLE_OUTLINE, Rect.from_dimensions(PRINT_AREA)),
    style(STYLE_WALLS, ...small_walls),
    style(Style.lines(Color.RED, 1), new Polyline({ vertices: solution_vertices, closed: false })),
  )

  return {
    filename: 'maze-zine.pdf',
    pixels_per_inch: 200,
    page_size_inches: US_LETTER_INCHES.transpose().dimensions,
    pages: [
      {
        scene: zine,
        dimensions: PRINT_AREA,
      },
      {
        scene: solution_scene,
        dimensions: PRINT_AREA,
      },
    ],
  }
}

export const SKETCHES = {
  template: make_static_sketch(ATC_SCREEN.dimensions, one_maze()),
}

export const PRINTABLES = {
  maze_zine: maze_zines(),
}
