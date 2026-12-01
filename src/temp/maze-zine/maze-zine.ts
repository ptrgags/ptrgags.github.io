import type p5 from 'p5'
import { make_static_sketch } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { ATC_SCREEN } from '../../core/dimensions.ts'
import { generate_maze } from '../../lib/maze/RandomDFSMaze.ts'
import { GridIndex } from '../../lib/data_structures/Grid.ts'
import { CardinalDirection } from '../../lib/data_structures/CardinalDirection.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { vec2 } from '../../lib/primitives/Vec2.ts'
import { Style } from '../../lib/styling/Style.ts'
import { Zine } from '../../lib/printables/Zine.ts'
import { range } from '../../lib/math/iteration/range.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { Oklch } from '../../lib/styling/Oklch.ts'
import { Color } from '../../lib/styling/Color.ts'
import type { Printable } from '../../lib/printables/Printable.ts'
import { US_LETTER_INCHES } from '../../lib/printables/dimensions.ts'
import { get_path, solve_maze } from '../../lib/maze/solve_maze.ts'
import { Rect } from '../../lib/primitives/Rect.ts'
import {
  render_all_paths,
  render_depth_gradient,
  render_path,
  render_walls,
} from './render_maze.ts'

function one_maze(): Drawable {
  const CELL_SIZE = 25
  const GRID_DIMENSIONS = ATC_SCREEN.dimensions.scale(1 / CELL_SIZE)
  const maze = generate_maze(GRID_DIMENSIONS.height, GRID_DIMENSIONS.width)
  const solution = solve_maze(maze, new GridIndex(0, 0))

  const all_paths = render_all_paths(solution, CELL_SIZE)

  const HUE = 180
  const START_COLOR = new Oklch(0.3, 0.1, HUE)
  const END_COLOR = new Oklch(0.9, 0.1, HUE)

  const depth_gradient = render_depth_gradient(solution, CELL_SIZE, START_COLOR, END_COLOR)
  const solution_path = get_path(solution, new GridIndex(27, 19))

  return group(
    style(Style.DEFAULT_LINES, ...render_walls(maze, CELL_SIZE)),
    style(Style.lines(Color.RED, 2), ...all_paths),
    depth_gradient,
    style(Style.lines(Color.YELLOW, 4), render_path(solution_path, CELL_SIZE)),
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
  const ENTRANCE = new GridIndex(rows - 4, 0)
  const EXIT = new GridIndex(2, cols - 1)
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
    const subgrid = maze.subgrid(new GridIndex(0, i * page_cols), new Direction2P(page_cols, rows))
    return group(page_rect, style(STYLE_WALLS, ...render_walls(subgrid, BIG_CELL_SIZE)))
  })

  // versatile?
  const TOP_AND_BOTTOM = rend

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
  const small_walls = render_walls(maze, SMALL_CELL_SIZE)

  const solution_path = render_path(get_path(solution, EXIT), SMALL_CELL_SIZE)

  const PRINT_AREA = ATC_SCREEN.dimensions.mul_components(new Direction2P(4, 2))

  const solution_scene = group(
    style(STYLE_OUTLINE, Rect.from_dimensions(PRINT_AREA)),
    style(STYLE_WALLS, ...small_walls),
    style(Style.lines(Color.RED, 1), solution_path),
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
