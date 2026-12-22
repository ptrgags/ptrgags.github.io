import type p5 from 'p5'
import { make_static_sketch } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, style, xform } from '../../lib/primitives/shorthand.ts'
import { ATC_SCREEN } from '../../core/dimensions.ts'
import { generate_maze } from '../../lib/maze/RandomDFSMaze.ts'
import { GridIndex } from '../../lib/data_structures/Grid.ts'
import { CardinalDirection } from '../../lib/data_structures/CardinalDirection.ts'
import { Style } from '../../lib/styling/Style.ts'
import { Zine } from '../../lib/printables/Zine.ts'
import { range } from '../../lib/math/iteration/range.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { Oklch } from '../../lib/styling/Oklch.ts'
import { Color } from '../../lib/styling/Color.ts'
import type { Printable, PrintablePage } from '../../lib/printables/Printable.ts'
import { US_LETTER_INCHES } from '../../lib/printables/dimensions.ts'
import { get_path, solve_maze } from '../../lib/maze/solve_maze.ts'
import { Rect } from '../../lib/primitives/Rect.ts'
import {
  render_all_paths,
  render_branches,
  render_cell_walls,
  render_depth_gradient,
  render_key_path,
  render_keys,
  render_locks,
  render_locks_and_keys,
  render_path,
  render_walls,
} from './render_maze.ts'
import { FlagSet } from '../../lib/binary/FlagSet.ts'
import { Rigid } from '../../lib/primitives/Rigid.ts'
import { mark_branches, place_locks_keys } from './maze_locks.ts'
import { divmod } from '../../lib/math/divmod.ts'
import { Polyline } from '../../lib/primitives/Polyline.ts'
import { zip } from '../../lib/iteration/zip.ts'
import { FriezeP1 } from '../../lib/symmetry/frieze_groups.ts'
import { CRS12 } from '../../lib/math/vector/CRS12.ts'
import { vec2, VSVec2 } from '../../lib/math/vector/Vec2.ts'
import { TextStyle } from '../../lib/styling/TextStyle.ts'
import { Text } from '../../lib/primitives/Text.ts'
import { ImageLibraryPDF } from '../../lib/pdf/ImageLibraryPDF.ts'
import { Arrow } from '../../lib/primitives/Arrow.ts'
import { BezierCurve } from '../../lib/primitives/BezierCurve.ts'
import { cell_center } from './cell_positions.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'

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

  const EXIT = new GridIndex(27, 19)
  const solution_path = get_path(solution, EXIT)

  const branches = mark_branches(solution, EXIT)
  const branch_gradient = render_branches(
    branches,
    CELL_SIZE,
    new Oklch(0.3, 0.1, 0),
    new Oklch(0.9, 0.1, 360),
  )

  const LOCK_STYLES = [Color.RED, Color.GREEN, Color.BLUE, Color.YELLOW, Color.MAGENTA].map((x) =>
    Style.lines(x, 2),
  )

  const locks_and_keys = place_locks_keys(branches, LOCK_STYLES.length, EXIT, 16)
  const lock_and_key_icons = render_locks_and_keys(locks_and_keys, LOCK_STYLES, CELL_SIZE)

  return group(
    style(Style.DEFAULT_LINES, ...render_walls(maze, CELL_SIZE)),
    //style(Style.lines(Color.RED, 2), ...all_paths),
    //depth_gradient,
    //branch_gradient,
    lock_and_key_icons,
    //branch_gradient,
    //style(Style.lines(Color.YELLOW, 4), render_path(solution_path, CELL_SIZE)),
  )
}

interface MazeDifficulty {
  label: string
  // How big is each grid square. Smaller cells produce a dense maze
  // which adds complexity
  cell_size: number
  // how big to draw the solution cells
  solution_cell_size: number
  // How many lock/key pairs to add to the maze
  max_locks: number
  // How big must a region be to have a key. This needs to be adjusted
  // for the cell size.
  min_branch_size: number
  // How many stars for displaying the difficulty rating
  stars: number
}

const EASY: MazeDifficulty = {
  label: 'easy',
  cell_size: 100,
  solution_cell_size: 64,
  max_locks: 1,
  min_branch_size: 3,
  stars: 1,
}

const MEDIUM: MazeDifficulty = {
  label: 'medium',
  cell_size: 50,
  solution_cell_size: 32,
  max_locks: 1,
  min_branch_size: 5,
  stars: 2,
}

const HARD: MazeDifficulty = {
  label: 'hard',
  cell_size: 25,
  solution_cell_size: 16,
  max_locks: 3,
  min_branch_size: 16,
  stars: 3,
}

const PPI = 200
const LABEL_PLACEHOLDER_DIMENSIONS = new Direction2P(1, 2.75).scale(PPI)
const LABEL_PLACEHOLDER = ATC_SCREEN.align(LABEL_PLACEHOLDER_DIMENSIONS, 'right', 'top')

function star(radius: number): Drawable {
  const tenth_roots = Direction2P.roots_of_unity(10)
  const radii = [1, 0.5, 1, 0.5, 1, 0.5, 1, 0.5, 1, 0.5]
  const vertices = zip(tenth_roots, radii)
    .map(([dir, r]) => {
      return dir.scale(r).scale(radius)
    })
    .toArray()

  return xform(Rigid.rot_n(-20), new Polyline({ vertices, closed: true }))
}

const Y_DIFFICULTY = 600

function difficulty_stars(star_count: number): Drawable {
  const crs = new CRS12(vec2(256, Y_DIFFICULTY - 8), vec2(48, 0))
  const star_shape = star(16)
  const STYLE_FILLED = new Style({
    fill: Color.BLACK,
    stroke: Color.BLACK,
    width: 1,
  })
  const STYLE_OPEN = Style.lines(Color.BLACK, 1)
  return new FriezeP1({
    crs,
    x_range: [0, 2],
    children(slot) {
      const { i } = slot

      if (i < star_count) {
        return style(STYLE_FILLED, star_shape)
      } else {
        return style(STYLE_OPEN, star_shape)
      }
    },
  })
}

function difficulty_rating(star_count: number): Drawable {
  const TEXT_STYLE = new TextStyle(48, 'left', 'center')
  return group(
    style(
      { style: Style.flat(Color.BLACK), text_style: TEXT_STYLE },
      new Text('Difficulty:', vec2(32, Y_DIFFICULTY)),
    ),
    difficulty_stars(star_count),
  )
}

function make_pages(difficulty: MazeDifficulty, image_library: ImageLibraryPDF): PrintablePage[] {
  // generate a big maze, 6 ATC pages wide
  const { width, height } = ATC_SCREEN.dimensions
  const BIG_CELL_SIZE = difficulty.cell_size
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
  const label = style(STYLE_OUTLINE, LABEL_PLACEHOLDER)

  const STYLE_WALLS = Style.lines(Color.BLACK, 6)

  const LOCK_STYLES = [new Color(0, 127, 0), new Color(127, 0, 255), new Color(255, 127, 0)]
    .map((x) => Style.lines(x, 2))
    .slice(0, difficulty.max_locks)
  const branches = mark_branches(solution, EXIT)
  const locks_and_keys = place_locks_keys(
    branches,
    LOCK_STYLES.length,
    EXIT,
    difficulty.min_branch_size,
  )

  const locks_by_page: GridIndex[][] = [[], [], [], [], [], []]
  const lock_styles_by_page: Style[][] = [[], [], [], [], [], []]
  const keys_by_page: GridIndex[][] = [[], [], [], [], [], []]
  const key_styles_by_page: Style[][] = [[], [], [], [], [], []]
  for (const [i, { key, lock }] of locks_and_keys.entries()) {
    const [key_page, key_col] = divmod(key.j, page_cols)
    const [lock_page, lock_col] = divmod(lock.j, page_cols)

    keys_by_page[key_page].push(new GridIndex(key.i, key_col))
    key_styles_by_page[key_page].push(LOCK_STYLES[i])
    locks_by_page[lock_page].push(new GridIndex(lock.i, lock_col))
    lock_styles_by_page[lock_page].push(LOCK_STYLES[i])
  }

  // Slice the maze into 6 pages since some will be rotated upside-down
  const [page1, page2, page3, page4, page5, page6] = range(6).map((i) => {
    const subgrid = maze.subgrid(new GridIndex(0, i * page_cols), new Direction2P(page_cols, rows))
    const locks = render_locks(locks_by_page[i], lock_styles_by_page[i], BIG_CELL_SIZE)
    const keys = render_keys(keys_by_page[i], key_styles_by_page[i], BIG_CELL_SIZE)

    return group(
      page_rect,
      style(STYLE_WALLS, ...render_walls(subgrid, BIG_CELL_SIZE)),
      locks,
      keys,
    )
  })

  // On the front/back cover, draw a one-cell long corridor
  const TOP_AND_BOTTOM = new FlagSet(0, 4) // ...versatile? lol
  TOP_AND_BOTTOM.set_flag(CardinalDirection.UP)
  TOP_AND_BOTTOM.set_flag(CardinalDirection.DOWN)

  const before_entrance = new GridIndex(ENTRANCE.i, page_cols - 1)
  const after_exit = new GridIndex(EXIT.i, 0)
  const entrance_walls = style(
    STYLE_WALLS,
    ...render_cell_walls(before_entrance, BIG_CELL_SIZE, TOP_AND_BOTTOM),
  )
  const exit_walls = style(
    STYLE_WALLS,
    ...render_cell_walls(after_exit, BIG_CELL_SIZE, TOP_AND_BOTTOM),
  )

  const the_amazing = new Text('The Amazing', vec2(250, 32))
  const title = xform(Rigid.translation(vec2(0, 64)), image_library.make_image('title'))

  const START_Y = 400
  const start_here = new Text('Start here', vec2(250, START_Y))

  const TAIL_X = 260
  const TANGENT_LENGTH = 128

  const entrance_center = cell_center(before_entrance, BIG_CELL_SIZE)
  const start_arrow = new Arrow({
    curve: new BezierCurve(
      vec2(TAIL_X, START_Y),
      vec2(TAIL_X + TANGENT_LENGTH, START_Y),
      VSVec2.add(entrance_center, vec2(-TANGENT_LENGTH, 0)),
      entrance_center,
    ),
    radii: vec2(16, 16),
  })

  const ARROW_STYLE = Style.lines(new Color(255, 127, 0), 8)

  const front = group(
    title,
    page_rect,
    style(
      {
        style: Style.flat(Color.BLACK),
        text_style: new TextStyle(32, 'center', 'top'),
      },
      the_amazing,
    ),
    entrance_walls,
    style(
      {
        style: Style.flat(Color.BLACK),
        text_style: new TextStyle(32, 'right', 'center'),
      },
      start_here,
    ),
    style(ARROW_STYLE, start_arrow),
    difficulty_rating(difficulty.stars),
  )

  // The reward for completing the maze
  const pizza = image_library.make_image('pizza')

  const unfold = new Text('Unfold zine for solution', vec2(250, 650))
  const unfold_arrow = new Arrow({
    curve: new LineSegment(vec2(450, 600), vec2(450, 675)),
    radii: vec2(16, 16),
  })
  const back = group(
    page_rect,
    pizza,
    label,
    exit_walls,
    style(
      {
        style: Style.flat(Color.BLACK),
        text_style: new TextStyle(32, 'center', 'baseline'),
      },
      unfold,
    ),
    style(ARROW_STYLE, unfold_arrow),
  )

  const zine = new Zine({
    pages: {
      front,
      page1,
      page2,
      page3,
      page4,
      page5,
      page6,
      back,
    },
    pixels_per_inch: 200,
  })

  // Second page: solution
  const solution_cell_size = difficulty.solution_cell_size
  const PRINT_AREA = ATC_SCREEN.dimensions.mul_components(new Direction2P(4, 2))

  // Draw the walls small enough to fit in the top half of the printed page.
  // This way the solution doesn't get cut off when folded and cut
  const STYLE_WALLS_SMALL = Style.lines(Color.BLACK, 2)
  const small_walls = render_walls(maze, solution_cell_size)

  // Draw the solution path, extending it a little outside the entrance
  // and exit for clarity
  const path = get_path(solution, EXIT)
  const extended_path = [EXIT.right().right(), ...path, ENTRANCE.left().left()]
  const solution_path = render_path(extended_path, solution_cell_size)

  // Center everything within the top half of the page. This will help compensate
  // for imprecise alignment when double-sided printing on a consumer-grade printer.
  const SOLUTION_DIMENSIONS = new Direction2P(cols, rows).scale(solution_cell_size)
  const TOP_HALF = Rect.from_dimensions(ATC_SCREEN.dimensions.mul_components(new Direction2P(4, 1)))
  const centered_solution = TOP_HALF.align(SOLUTION_DIMENSIONS, 'center', 'center')
  const translate_center = Rigid.translation(centered_solution.position)

  const small_locks_and_keys = render_locks_and_keys(
    locks_and_keys,
    LOCK_STYLES,
    solution_cell_size,
  )

  const paths = locks_and_keys.map((x, i) => {
    return style(LOCK_STYLES[i], render_key_path(branches, x.key, solution_cell_size))
  })

  const solution_scene = group(
    style(STYLE_OUTLINE, Rect.from_dimensions(PRINT_AREA)),
    xform(
      translate_center,
      style(STYLE_WALLS_SMALL, ...small_walls),
      style(Style.lines(Color.RED, 1), solution_path),
      small_locks_and_keys,
      ...paths,
    ),
  )

  return [
    {
      scene: zine,
      dimensions: PRINT_AREA,
    },
    {
      scene: solution_scene,
      dimensions: PRINT_AREA,
    },
  ]
}

const IMAGES = new ImageLibraryPDF({
  title: '/assets/local/maze-zine/title.png',
  pizza: '/assets/local/maze-zine/pizza.png',
})

function maze_zine(difficulty: MazeDifficulty): Printable {
  return {
    filename: `maze-zine-${difficulty.label}.pdf`,
    pixels_per_inch: 200,
    page_size_inches: US_LETTER_INCHES.transpose().dimensions,
    pages: {
      images: IMAGES,
      make_pages: (lib) => make_pages(difficulty, lib),
    },
  }
}

export const SKETCHES = {
  template: make_static_sketch(ATC_SCREEN.dimensions, one_maze()),
}

export const PRINTABLES = {
  easy: maze_zine(EASY),
  medium: maze_zine(MEDIUM),
  hard: maze_zine(HARD),
}
